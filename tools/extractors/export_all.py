"""Discover and export retail Card Warriors master data and English messages.

No hard-coded effect table names are required. Unknown values are preserved rather
than interpreted. This exports data, not executable game logic.
"""
import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from inspect_cards import inventory, read_payload, table_rows, name_table, pak_paths
from card_text import english_messages
from export_starter import DISPLAY_NAMES, TYPES

TCG_SCOPE = r'(?:^|/)DLC/TCG/'
DEFAULT_PATTERN = r'/(?:MasterData|Tutorial)/.*\.(?:uasset|uexp)$'
MESSAGE_SCOPE = re.compile(r'^(?:C_|Card_|TCG_)', re.I)
IMPORTANT = ('DT_BattleTutorialParam','DT_OfflineTutorialConfig','DT_OfflineTutorialNPCActions','DT_CardAbilityOfflineDataParam','DT_CardAbilityFilterParam','DT_TCGSystemConfig','DT_PracticeOpponents','DT_PracticeRewards','DT_AIPresets','DT_OfflineInitOwnedCards','DT_OfflineInitItem','DT_OfflineCardPacks','DT_OfflineCardPackRates','DT_OfflineCardPackGroups','DT_OfflineCardPackCardVolumes','DT_MasterMissions','DT_MasterMissionRewards')


def write(path,obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2,allow_nan=False)+'\n',encoding='utf-8')


def enum(v): return v.rsplit('::',1)[-1] if isinstance(v,str) else v


def refs(value,messages,path=''):
    """Only exact localization matches; do not guess translations by card ID."""
    if isinstance(value,str) and value in messages:
        yield {'field':path,'key':value,'text':messages[value]}
    elif isinstance(value,dict):
        if 'key' in value and 'source' in value and value['key'] in messages:
            yield {'field':path,'key':value['key'],'text':messages[value['key']]}
        elif '$hex' not in value:
            for k,v in value.items(): yield from refs(v,messages,f'{path}.{k}' if path else k)
    elif isinstance(value,list):
        for i,v in enumerate(value): yield from refs(v,messages,f'{path}[{i}]')


def undecoded(value,path=''):
    if isinstance(value,dict):
        if '$hex' in value: yield {'field':path,'type':value['$type'],'reason':value.get('$reason')}
        else:
            for k,v in value.items(): yield from undecoded(v,f'{path}.{k}' if path else k)
    elif isinstance(value,list):
        for i,v in enumerate(value): yield from undecoded(v,f'{path}[{i}]')


def table_id(pak,stem):
    safe=re.sub(r'[^A-Za-z0-9_-]','_',stem.rsplit('/',1)[-1])[:90]
    return safe+'-'+hashlib.sha256((pak.name+'\0'+stem).encode()).hexdigest()[:12]


def export(path,out,pattern=DEFAULT_PATTERN,raw_assets=False,include_non_tcg=False):
    if out.exists() and any(out.iterdir()): raise ValueError("Use a fresh output directory so older main-game files cannot remain in the export")
    out.mkdir(parents=True,exist_ok=True)
    paks=pak_paths(path);errors=[];manifest=[];index=[];cards={};card_sources={};decks=[];unknown_counts=Counter()
    try: messages=english_messages(path)
    except Exception as exc:
        messages={};errors.append({'stage':'localization','error':str(exc)})
    selected_messages={k:v for k,v in messages.items() if MESSAGE_SCOPE.search(k)}
    if include_non_tcg: selected_messages=dict(messages)
    exact_refs=set();important={}
    # Inventory separately for each pak, retain provenance and don't silently
    # merge different versions of the same table.
    for pak in paks:
        pairs={}
        try:
            for name,entry,pos in inventory(pak,pattern):
                if not include_non_tcg and not re.search(TCG_SCOPE,name,re.I): continue
                manifest.append({'pak':pak.name,'asset':name})
                if name.endswith(('.uasset','.uexp')):
                    stem,suffix=name.rsplit('.',1)
                    pairs.setdefault(stem,{})[suffix]=(entry,pos)
        except Exception as exc:
            errors.append({'pak':pak.name,'stage':'inventory','error':str(exc)});continue
        for stem,parts in sorted(pairs.items()):
            ident=table_id(pak,stem);record={'pak':pak.name,'asset':stem,'id':ident};index.append(record)
            if set(parts)!={'uasset','uexp'}:
                record['status']='missing companion';errors.append(record.copy());continue
            payload={};names=[]
            try:
                payload={k:read_payload(pak,*v) for k,v in parts.items()}
                # Save raw bytes on request, even when decoding fails.
                if raw_assets:
                    rawdir=out/'raw';rawdir.mkdir(exist_ok=True)
                    for ext,blob in payload.items(): (rawdir/f'{ident}.{ext}').write_bytes(blob)
                try: names=name_table(payload['uasset'])
                except Exception: names=[]
                warnings=[]
                rows=table_rows(payload['uasset'],payload['uexp'],warnings)
                unresolved=list(undecoded(rows));unknown_counts.update(x['type'] for x in unresolved)
                record.update(status='decoded',rows=len(rows),unknown_properties=len(unresolved),fields=sorted({k for row in rows.values() for k in row}))
                localized=list(refs(rows,messages));exact_refs.update(x['key'] for x in localized)
                table={'source':record,'names':names,'rows':rows,'undecoded':unresolved,'localized_fields':localized}
                write(out/'tables'/f'{ident}.json',table)
                name=stem.rsplit('/',1)[-1]
                if name in IMPORTANT:
                    important.setdefault(name,[]).append(ident)
                    write(out/'important'/f'{ident}.json',table)
            except Exception as exc:
                record.update(status='not decoded',error=str(exc));errors.append(record.copy())
                # Names and printable strings still help identify Blueprint or unusual tables.
                if payload:
                    try:
                        write(out/'unparsed'/f'{ident}.json',{'source':record,'names':names,'strings':{ext:[x.decode('ascii') for x in re.findall(rb'[ -~]{5,}',blob)] for ext,blob in payload.items()}})
                    except Exception: pass
                continue
            if stem.rsplit('/',1)[-1]=='DT_CardOfflineDataParam':
                card_sources[ident]={'source':record,'rows':rows}
                for k,row in rows.items():
                    if not k.isdecimal(): continue
                    if k in cards:
                        errors.append({'stage':'card duplicate','id':k,'source':ident,'note':'Retained first source in cards.json; all versions in card_sources.json'})
                        continue
                    matches=list(refs(row,messages))
                    card_text={suffix:messages[f'Card_{k}_{suffix}'] for suffix in ('Character','Event','Flavor','FlavorText','EffectText','EffectText_R','EffectText_R2') if f'Card_{k}_{suffix}' in messages}
                    cards[k]={'id':int(k),'name':card_text.get('Character') or card_text.get('Event') or DISPLAY_NAMES.get(int(k)),'english':card_text, 'cost':row.get('cost'),'attack':row.get('attack'),'hp':row.get('health'),'grade':row.get('grade'),'type':TYPES.get(enum(row.get('card_type')),enum(row.get('card_type'))) if isinstance(row.get('card_type'),str) else None,'symbol':enum(row.get('symbol_type')),'source':ident,'localized_fields':matches,'raw':row}
            # Detect deck row structure rather than assume the asset's name.
            if rows and all(isinstance(r.get('CardNo'),int) and isinstance(r.get('CardNum'),int) and 0<=r['CardNum']<=1000 for r in rows.values()):
                decks.append({'source':record,'entries':[{'row':k,'id':v['CardNo'],'count':v['CardNum'],'raw':v} for k,v in rows.items()]})
            print(f'{pak.name}: {stem} ({record["rows"]} rows, {record["unknown_properties"]} undecoded fields)',file=sys.stderr)
    for d in decks:
        d.update(main=[],sp=[],unclassified=[])
        for e in d['entries']:
            c=cards.get(str(e['id']),{});kind=c.get('type');zone='sp' if kind=='sp' else 'main' if kind in ('character','event') else 'unclassified'
            d[zone].extend([e['id']]*e['count'])
    selected_messages.update({k:messages[k] for k in exact_refs})
    write(out/'english_messages.json',selected_messages)
    write(out/'battle_messages_candidates.json',{k:v for k,v in selected_messages.items() if re.search(r'^(?:Card_|C_(?:Tutorial|Battle|EffectInfo|Log|Card|Deck|Training|Mission|Shop))',k,re.I)})
    write(out/'important_tables.json',{'found':important,'missing':[n for n in IMPORTANT if n not in important]})
    write(out/'asset_inventory.json',manifest);write(out/'table_index.json',index);write(out/'cards.json',cards);write(out/'card_sources.json',card_sources);write(out/'decks.json',decks);write(out/'errors.json',errors)
    summary={'paks':[p.name for p in paks],'matched_assets':len(manifest),'decoded_tables':sum(r['status']=='decoded' for r in index),'cards':len(cards),'deck_tables':len(decks),'english_messages':len(selected_messages),'scope':'all selected paths' if include_non_tcg else 'DLC/TCG only','missing_important_tables':[n for n in IMPORTANT if n not in important],'undecoded_property_types':dict(unknown_counts),'errors':len(errors)}
    write(out/'summary.json',summary);return summary


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('pak',type=Path,help='Directory containing original PC .pak files (or one .pak)')
    p.add_argument('output',type=Path)
    p.add_argument('--pattern',default=DEFAULT_PATTERN,help='Regex within the DLC/TCG scope')
    p.add_argument('--include-non-tcg',action='store_true',help='Explicitly allow matches outside DLC/TCG (not recommended)')
    p.add_argument('--raw-assets',action='store_true',help='Also preserve matched uasset/uexp binaries; can use substantial disk space')
    a=p.parse_args();print(json.dumps(export(a.pak,a.output,a.pattern,a.raw_assets,a.include_non_tcg),indent=2))


if __name__=='__main__': main()
