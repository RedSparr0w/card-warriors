"""Synthetic fixtures matching the original parser's UE4 v7 assumptions."""
import hashlib
import json
import struct
import tempfile
import unittest
import zlib
from pathlib import Path
from inspect_cards import inventory, read_payload, table_rows
from card_text import english_messages
from export_all import export


def p(fmt,*v): return struct.pack('<'+fmt,*v)
def fs(s,wide=False):
    raw=s.encode('utf-16-le' if wide else 'utf-8')+(b'\0\0' if wide else b'\0')
    return p('i',-len(raw)//2 if wide else len(raw))+raw


def fixture(rows):
    names=['None'];
    def fn(s):
        if s not in names: names.append(s)
        return p('ii',names.index(s),0)
    def prop(key,kind,raw,extra=b'',index=0):return fn(key)+fn(kind)+p('ii',len(raw),index)+extra+b'\0'+raw
    def encode(k,typ,v):
        if typ=='IntProperty': return prop(k,typ,p('i',v))
        if typ=='NameProperty': return prop(k,typ,fn(v))
        if typ=='StrProperty': return prop(k,typ,fs(v,wide=True))
        if typ=='BoolProperty': return prop(k,typ,b'',bytes([v]))
        if typ=='FloatProperty': return prop(k,typ,p('f',v))
        if typ=='ArrayProperty':return prop(k,typ,p('i',len(v))+b''.join(p('i',x) for x in v),fn('IntProperty'))
        if typ=='MapProperty':return prop(k,typ,v,fn('NameProperty')+fn('IntProperty'))
        if typ=='TextProperty':return prop(k,typ,p('Ib',0,0)+fs('NS')+fs('KEY')+fs(v))
        raise AssertionError(typ)
    data=fn('None')+p('ii',0,len(rows))
    for row,fields in rows.items():
        data+=fn(row)+b''.join(encode(k,t,v) for k,t,v in fields)+fn('None')
    data+=p('I',0x9e2a83c1)
    header=bytearray(49);struct.pack_into('<ii',header,41,len(names),49)
    return bytes(header)+b''.join(fs(n)+b'\0'*4 for n in names),data


def make_pak(path,assets):
    body=b'';index=fs('../../../')+p('i',len(assets))
    for n,(name,raw) in enumerate(assets.items()):
        method=n%2; packed=zlib.compress(raw) if method else raw;start=len(body)
        if method:
            header_size=73
            entry=p('QQQI',start,len(packed),len(raw),method)+hashlib.sha1(packed).digest()+p('iQQBI',1,header_size,header_size+len(packed),0,len(raw))
        else:entry=p('QQQI',start,len(raw),len(raw),0)+hashlib.sha1(raw).digest()+p('BI',0,0)
        body+=entry+packed;index+=fs(name)+entry
    path.write_bytes(body+index+p('IIQQ20s',0x5A6F12E1,7,len(body),len(index),hashlib.sha1(index).digest()))


class Extractors(unittest.TestCase):
    def test_decoder_and_export(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);pak=root/'pakchunk1-WindowsNoEditor.pak';assets={}
            def add(stem,rows):
                for ext,raw in zip(('uasset','uexp'),fixture(rows)):assets[stem+'.'+ext]=raw
            add('DLC/TCG/MasterData/Card/DT_CardOfflineDataParam',{'1013':[('cost','IntProperty',3),('attack','IntProperty',6000),('health','IntProperty',5000),('grade','IntProperty',0),('card_type','NameProperty','EType::Character'),('symbol_type','NameProperty','ESymbol::Circle'),('text_key','NameProperty','CARD_1013'),('effect_ids','ArrayProperty',[2,3]),('flag','BoolProperty',True),('speed','FloatProperty',1.5),('unknown','MapProperty',b'\x01\x02\x03'),('localized','TextProperty','Test text')]})
            add('DLC/TCG/MasterData/Deck/DT_PlayerDefaultDeck001',{'1':[('CardNo','IntProperty',1013),('CardNum','IntProperty',3)]})
            add('AT/Content/Message/PLAT_W/en_US/messageData',{'CARD_1013':[('Message','StrProperty','Gohan ✓')], 'TUTORIAL1':[('Message','StrProperty','Summon a card')]})
            add('AT/Content/MasterData/Quest/DT_QuestData',{'1':[('cost','IntProperty',5)]})
            make_pak(pak,assets)
            for name,index,pos in inventory(pak,'.*'):self.assertEqual(read_payload(pak,index,pos),assets[name])
            self.assertEqual(english_messages(root,{'CARD_1013'}),{'CARD_1013':'Gohan ✓'})
            out=root/'export';summary=export(root,out,r'/MasterData/',True)
            self.assertEqual(summary['cards'],1);self.assertEqual(summary['decoded_tables'],2);self.assertEqual(summary['english_messages'],1);self.assertEqual(summary['undecoded_property_types'],{'MapProperty':1});self.assertEqual(summary['errors'],0)
            c=json.loads((out/'cards.json').read_text())['1013'];self.assertEqual(c['type'],'character');self.assertEqual(c['raw']['effect_ids'],[2,3]);self.assertEqual(c['raw']['unknown']['$hex'],'010203');self.assertEqual(c['raw']['localized']['source'],'Test text');self.assertEqual(c['localized_fields'][0]['text'],'Gohan ✓');self.assertEqual(c['raw']['flag'],True);self.assertEqual(c['raw']['speed'],1.5)
            self.assertEqual(json.loads((out/'decks.json').read_text())[0]['main'],[1013]*3);self.assertEqual(len(list((out/'raw').iterdir())),4);self.assertTrue(all('/TCG/' in r['asset'] for r in json.loads((out/'asset_inventory.json').read_text())));self.assertNotIn('TUTORIAL1',json.loads((out/'english_messages.json').read_text()));self.assertRaises(ValueError,export,root,out)
    def test_truncation(self):
        h,e=fixture({'a':[('cost','IntProperty',1)]});self.assertRaises(ValueError,table_rows,h,e[:-5])

if __name__=='__main__':unittest.main()
