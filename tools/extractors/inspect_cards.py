"""Inspect cooked Card Warriors assets in the original Steam build's UE4 v7 paks."""

import argparse
import hashlib
import json
import re
import struct
import zlib
from pathlib import Path


def inventory(pak, pattern):
    with pak.open("rb") as stream:
        stream.seek(-44, 2)
        magic, version, offset, length, digest = struct.unpack("<IIQQ20s", stream.read(44))
        if (magic, version) != (0x5A6F12E1, 7):
            raise ValueError(f"Unsupported pak layout: {pak}")
        stream.seek(offset)
        index = stream.read(length)
    if hashlib.sha1(index).digest() != digest:
        raise ValueError(f"Pak index checksum mismatch: {pak}")
    mount_length, = struct.unpack_from("<i", index)
    pos = 4 + abs(mount_length) * (2 if mount_length < 0 else 1)  # Skip mount-point FString.
    count, = struct.unpack_from("<i", index, pos)
    pos += 4
    match = re.compile(pattern, re.I).search
    for _ in range(count):
        length, = struct.unpack_from("<i", index, pos)
        pos += 4
        width = 2 if length < 0 else 1
        end = pos + abs(length) * width
        name = index[pos:end-width].decode("utf-16-le" if length < 0 else "utf-8")
        if match(name):
            yield name, index, end
        method, = struct.unpack_from("<I", index, end+24)
        blocks = struct.unpack_from("<I", index, end+48)[0] if method else 0
        pos = end + 53 + (4 + 16 * blocks if method else 0)
    if pos != len(index):
        raise ValueError(f"Unexpected trailing index data: {pak}")


def read_payload(pak, entry, pos):
    base, size, raw_size, method = struct.unpack_from("<QQQI", entry, pos)
    with pak.open("rb") as stream:
        if method == 0:
            if entry[pos + 48]:
                raise ValueError("Unsupported encrypted payload")
            stream.seek(base + 53)
            result = stream.read(size)
        elif method == 1:
            count, = struct.unpack_from("<I", entry, pos + 48)
            flags = entry[pos + 52 + 16 * count]
            if flags:
                raise ValueError("Unsupported encrypted payload")
            blocks = []
            for n in range(count):
                start, end = struct.unpack_from("<QQ", entry, pos + 52 + n * 16)
                stream.seek(base + start)
                blocks.append(zlib.decompress(stream.read(end - start)))
            result = b"".join(blocks)
        else:
            raise ValueError(f"Unsupported compression method {method}")
    if len(result) != raw_size:
        raise ValueError("Payload length mismatch")
    return result


class Reader:
    def __init__(self, data, names=(), pos=0):
        self.data, self.names, self.pos = data, names, pos

    def take(self, n):
        if n < 0 or self.pos + n > len(self.data):
            raise ValueError(f"Truncated or invalid length {n} at {self.pos}")
        out = self.data[self.pos:self.pos+n]
        self.pos += n
        return out

    def unpack(self, fmt):
        return struct.unpack("<" + fmt, self.take(struct.calcsize("<" + fmt)))[0]

    def integer(self):
        return self.unpack("i")

    def fname(self):
        idx, num = self.integer(), self.integer()
        if not 0 <= idx < len(self.names) or num < 0:
            raise ValueError(f"Invalid FName {idx}:{num}")
        return self.names[idx] if not num else f"{self.names[idx]}_{num-1}"

    def string(self):
        n = self.integer()
        if not n:
            return ""
        width = 2 if n < 0 else 1
        raw = self.take(abs(n)*width)
        if raw[-width:] != bytes(width):
            raise ValueError("FString missing terminator")
        return raw[:-width].decode("utf-16-le" if n < 0 else "utf-8")

    def remaining(self):
        return len(self.data)-self.pos


SCALARS = {"Int8Property":"b", "Int16Property":"h", "IntProperty":"i",
           "Int64Property":"q", "UInt16Property":"H", "UInt32Property":"I",
           "UInt64Property":"Q", "FloatProperty":"f", "DoubleProperty":"d",
           "ObjectProperty":"i", "ClassProperty":"i", "InterfaceProperty":"i"}


def undecoded(kind, raw, meta=None, reason=None):
    # Retain the actual bytes, not merely a type and size placeholder.
    out = {"$type":kind, "$size":len(raw), "$hex":raw.hex()}
    if meta: out["$tag"] = meta
    if reason: out["$reason"] = str(reason)
    return out


def property_tag(r):
    key = r.fname()
    if key == "None": return None
    kind, size, index = r.fname(), r.integer(), r.integer()
    meta = {}
    if kind in ("EnumProperty", "ByteProperty"):
        meta["enum"] = r.fname()
    elif kind in ("ArrayProperty", "SetProperty"):
        meta["inner"] = r.fname()
    elif kind == "MapProperty":
        meta["key"], meta["value"] = r.fname(), r.fname()
    elif kind == "StructProperty":
        meta["struct"] = r.fname()
        meta["guid"] = r.take(16).hex()
    elif kind == "BoolProperty":
        meta["bool"] = bool(r.unpack("B"))
    # Same cooked UE4 tagged-property format as the supplied parser.
    guid = r.unpack("B")
    if guid not in (0,1): raise ValueError(f"Invalid property GUID flag for {key}")
    if guid: meta["property_guid"] = r.take(16).hex()
    if size < 0 or index < 0: raise ValueError(f"Invalid property size/index for {key}")
    return key,kind,size,index,meta


def decode_value(r, kind, meta, depth=0):
    if depth > 24: raise ValueError("Property nesting limit")
    if kind in SCALARS:
        v = r.unpack(SCALARS[kind])
        if isinstance(v,float) and not __import__('math').isfinite(v):
            raise ValueError("Non-finite float")
        return v
    if kind in ("NameProperty","EnumProperty"): return r.fname()
    if kind == "ByteProperty":
        return r.unpack("B") if r.remaining()==1 or meta.get("enum")=="None" else r.fname()
    if kind == "BoolProperty": return meta["bool"] if "bool" in meta else bool(r.unpack("B"))
    if kind == "StrProperty": return r.string()
    if kind == "TextProperty":
        flags, history = r.unpack("I"), r.unpack("b")
        if history == 0:
            return {"namespace":r.string(), "key":r.string(), "source":r.string(), "flags":flags}
        # Other FText histories are version dependent. Preserve them verbatim.
        raise ValueError(f"FText history {history} not decoded")
    if kind == "StructProperty":
        name = meta.get("struct")
        if name in ("Vector", "Rotator", "Vector2D", "LinearColor", "Quat"):
            axes = {"Vector":"xyz","Rotator":"pyr","Vector2D":"xy","LinearColor":"rgba","Quat":"xyzw"}[name]
            return {k:r.unpack("f") for k in axes}
        if name == "Guid": return r.take(16).hex()
        # User-defined structs may themselves be tagged property sequences.
        return properties(r, depth+1)
    if kind == "ArrayProperty":
        count = r.integer()
        if not 0 <= count <= 1_000_000: raise ValueError("Invalid array count")
        inner = meta["inner"]
        if inner == "StructProperty":
            # Cooked versions may include an inner struct property tag. Do not
            # guess untagged binary struct layouts; fall back to raw payload.
            tag = property_tag(r)
            if not tag or tag[1] != "StructProperty": raise ValueError("No inner struct tag")
            return [decode_value(r, inner, tag[4], depth+1) for _ in range(count)]
        if inner not in (*SCALARS,"NameProperty","StrProperty","BoolProperty","ByteProperty","EnumProperty"):
            raise ValueError(f"Unsupported array inner type {inner}")
        inner_meta = {"enum":"None"} if inner=="ByteProperty" else {}
        return [decode_value(r,inner,inner_meta,depth+1) for _ in range(count)]
    raise ValueError(f"Unsupported property {kind}")


def properties(r, depth=0, warnings=None, prefix=""):
    if depth>24: raise ValueError("Property nesting limit")
    fields = {}
    while True:
        tag = property_tag(r)
        if tag is None: return fields
        key, kind, size, index, meta = tag
        raw = r.take(size)
        value_reader = Reader(raw,r.names)
        label = f"{key}[{index}]" if index else key
        if label in fields: raise ValueError(f"Duplicate property {label}")
        try:
            value = decode_value(value_reader,kind,meta,depth)
            if value_reader.remaining(): raise ValueError(f"{value_reader.remaining()} unconsumed bytes")
        except (ValueError, KeyError, struct.error, UnicodeError, IndexError) as e:
            value = undecoded(kind,raw,meta,e)
            if warnings is not None: warnings.append({"field":prefix+label,"type":kind,"reason":str(e)})
        fields[label] = value


def name_table(header):
    count, pos = struct.unpack_from("<ii",header,41)
    if not 0 <= count <= 1_000_000 or not 0 <= pos < len(header):
        raise ValueError("Unsupported name table layout")
    r = Reader(header,pos=pos)
    names=[]
    for _ in range(count):
        names.append(r.string())
        r.take(4) # Name hashes, as in the supplied UE4 build.
    return names


def table_rows(header, export, warnings=None):
    """Decode tagged DataTables; preserve unsupported property payloads as hex."""
    r = Reader(export,name_table(header))
    properties(r,warnings=warnings,prefix="$table.")
    guid = r.integer()
    if guid not in (0,1): raise ValueError("Unexpected UObject GUID flag")
    if guid: r.take(16)
    count = r.integer()
    if not 0 <= count <= 1_000_000: raise ValueError("Invalid DataTable row count")
    rows = {}
    for _ in range(count):
        row = r.fname()
        if row in rows: raise ValueError(f"Duplicate row {row}")
        rows[row] = properties(r,warnings=warnings,prefix=row+".")
    if r.remaining()!=4: raise ValueError(f"Unexpected trailing table data ({r.remaining()} bytes)")
    return rows


def pak_paths(path):
    path = Path(path)
    if path.is_file(): return [path]
    paks = sorted(path.glob("*.pak"))
    if not paks: raise FileNotFoundError(f"No .pak files in {path}")
    return paks


def matching_tables(pak, pattern):
    """Yield each matched asset pair, reading one table at a time."""
    pairs = {}
    for name,index,pos in inventory(pak,pattern):
        stem,suffix = name.rsplit(".",1) if "." in name else (name,"")
        if suffix in ("uasset","uexp"):
            pairs.setdefault(stem,{})[suffix]=(index,pos)
    for stem,parts in sorted(pairs.items()):
        yield stem,parts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pak_dir", type=Path)
    parser.add_argument("--pattern", default=r"/DLC/TCG/MasterData/|^DLC/TCG/MasterData/")
    parser.add_argument("--include-non-tcg", action="store_true")
    parser.add_argument("--strings", action="store_true")
    parser.add_argument("--rows", action="store_true", help="Decode matching DataTables")
    args = parser.parse_args()
    for pak in pak_paths(args.pak_dir):
        pairs = {}
        for name, index, pos in inventory(pak, args.pattern):
            if not args.include_non_tcg and not re.search(r"(?:^|/)DLC/TCG/", name, re.I): continue
            if args.rows:
                if not name.endswith((".uexp", ".uasset")):
                    continue
                stem, suffix = name.rsplit(".", 1)
                pairs.setdefault(stem, {})[suffix] = read_payload(pak, index, pos)
                continue
            record = {"pak": pak.name, "asset": name}
            if args.strings:
                payload = read_payload(pak, index, pos)
                record["strings"] = [s.decode() for s in re.findall(rb"[ -~]{4,}", payload)]
            print(json.dumps(record))
        for stem, parts in pairs.items():
            print(json.dumps({"asset": stem, "rows": table_rows(parts["uasset"], parts["uexp"])}))


if __name__ == "__main__":
    main()
