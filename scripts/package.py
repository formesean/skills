import hashlib
import json
import re
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?", version):
    raise SystemExit(f"Invalid release version {version!r}")
if sys.argv[1:] and sys.argv[1:] != [f"v{version}"]:
    raise SystemExit(f"Expected release tag v{version}")


def contents(folder):
    return {p.relative_to(folder).as_posix(): p.read_bytes()
            for p in folder.rglob("*") if p.is_file()}


def package(provider, stage):
    files = contents(dist / provider)
    if not {"INSTALL.md", "LICENSE", "skills/rugby-mode/SKILL.md", "skills/setup-rugby/SKILL.md"} <= files.keys():
        raise SystemExit(f"Incomplete build for {provider}")
    path = stage / f"rugby-{provider}-{version}.zip"
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED)
    with ZipFile(path) as archive, TemporaryDirectory(prefix="Rugby ü ") as tmp:
        if archive.namelist() != sorted(files):
            raise SystemExit(f"Unexpected ZIP entry order for {provider}")
        archive.extractall(tmp)
        if contents(Path(tmp)) != files:
            raise SystemExit(f"Archive verification failed for {provider}")
    return f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n"


with TemporaryDirectory(dir=dist) as tmp:
    stage = Path(tmp)
    sums = "".join(package(provider, stage) for provider in ("codex", "claude-code"))
    (stage / "SHA256SUMS").write_bytes(sums.encode("ascii"))
    for path in list(stage.iterdir()):
        path.replace(dist / path.name)
    print(sums, end="")
