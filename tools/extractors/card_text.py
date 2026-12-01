"""Export English PC localization keys, including tutorial and card-effect text."""
import argparse
import json
import re
from pathlib import Path
from inspect_cards import inventory, read_payload, table_rows, pak_paths

PATTERN = r"(?:^|/)AT/Content/Message/PLAT_W/en_US/messageData\.(uasset|uexp)$"


def english_messages(pakchunk0_path, keys=None):
    """Return all shipped English messages, or only the supplied exact keys."""
    messages = {}
    found = False
    for pak in pak_paths(pakchunk0_path):
        parts = {Path(name).suffix: read_payload(pak, entry, pos)
                 for name, entry, pos in inventory(pak, PATTERN)}
        if not parts:
            continue
        if set(parts) != {".uasset", ".uexp"}:
            raise ValueError(f"Incomplete English messageData assets in {pak.name}")
        found = True
        rows = table_rows(parts[".uasset"], parts[".uexp"])
        for key, row in rows.items():
            if keys is None or key in keys:
                v = row.get("Message")
                if isinstance(v, dict) and "source" in v:
                    v = v["source"]
                if isinstance(v, str):
                    messages[key] = v
    if not found:
        raise ValueError(f"Missing PC English messageData assets in {pakchunk0_path}")
    return messages


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('pak', type=Path, help='pakchunk0 or directory containing all paks')
    p.add_argument('output', type=Path)
    p.add_argument('--pattern', default='.*', help='Regex over both localization keys and message text')
    p.add_argument('--include-non-tcg', action='store_true', help='Include all main-game localization keys')
    p.add_argument('--key', action='append', help='Exact localization key; repeat to select multiple')
    a = p.parse_args()
    regex = re.compile(a.pattern,re.I)
    out = {k:v for k,v in english_messages(a.pak,set(a.key) if a.key else None).items()
           if (a.key or a.include_non_tcg or re.match(r"^(?:C_|Card_|TCG_)",k,re.I)) and (regex.search(k) or regex.search(v))}
    a.output.parent.mkdir(parents=True,exist_ok=True)
    a.output.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'{len(out)} English messages exported to {a.output}')


if __name__=='__main__': main()
