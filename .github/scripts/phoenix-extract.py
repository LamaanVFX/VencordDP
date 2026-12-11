# Extract only the regular Discord.exe member, without extracting any other paths.
import sys, tarfile, shutil, hashlib, json
from pathlib import Path
out=Path(sys.argv[1])
with tarfile.open(out/"full.tar", "r:") as archive:
    matches=[m for m in archive if m.name in ("files/Discord.exe","files/DiscordDevelopment.exe") and m.isfile()]
    if len(matches)!=1: raise RuntimeError(f"Expected one executable, found {len(matches)}")
    m=matches[0]
    if not 100_000_000 <= m.size <= 1_000_000_000: raise RuntimeError("Unexpected executable size")
    with archive.extractfile(m) as src, (out/"Discord.exe").open("wb") as dst: shutil.copyfileobj(src,dst)
with (out/"Discord.exe").open("rb") as f:
    if f.read(2)!=b"MZ": raise RuntimeError("Not PE executable")
with (out/"Discord.exe").open("rb") as f:
    digest=hashlib.file_digest(f,"sha256").hexdigest()
meta=json.loads((out/"target.json").read_text())
meta["executableSha256"]=digest
meta["executableSize"]=m.size
(out/"target.json").write_text(json.dumps(meta,indent=2))
