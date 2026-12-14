"""Package an already-built Vaelen Loom for Windows x64, with no paid/network API.
The developer needs Go installed; the portable bundle user does not.
"""
from argparse import ArgumentParser
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent.parent

def copy_zip(out, files):
    with ZipFile(out, "w", ZIP_DEFLATED, compresslevel=8) as archive:
        for path, target in files:
            archive.write(path, target)
    with ZipFile(out) as archive:
        if archive.testzip() is not None:
            raise RuntimeError(f"Archive integrity check failed: {out.name}")

def sha256(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def main():
    parser = ArgumentParser()
    parser.add_argument("--out", type=Path, default=ROOT / "test-results" / "windows")
    parser.add_argument("--go", default="go")
    parser.add_argument("--label", default="VaelenLoom")
    args = parser.parse_args()
    dist = ROOT / "dist"
    if not ((dist / "index.html").is_file() and (dist / "sw.js").is_file()):
        parser.error("Build dist first with npm run build.")
    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="vaelen-portable-") as work:
        staging = Path(work)
        guide = staging / "ПРОЧТИ_МЕНЯ.txt"
        notes = (ROOT / "docs" / "production" / "WINDOWS.md").read_text(encoding="utf-8")
        guide.write_text(notes.replace("`", "").replace("**", ""), encoding="utf-8-sig")
        windows_notes = (guide, guide.name)
        for path in (ROOT / "tools" / "portable").glob("*.go"):
            shutil.copyfile(path, staging / path.name)
        shutil.copyfile(ROOT / "tools" / "portable" / "go.mod", staging / "go.mod")
        shutil.copytree(dist, staging / "dist")
        env = dict(os.environ, GOTOOLCHAIN="local", GOOS="windows", GOARCH="amd64",
                   CGO_ENABLED="0", GOPROXY="off", GOTELEMETRY="off")
        exe = out / "VaelenLoom.exe"
        subprocess.run([args.go, "build", "-trimpath", "-buildvcs=false", "-ldflags=-s -w -H=windowsgui",
                        "-o", str(exe), "."], cwd=staging, env=env, check=True)
        with exe.open("rb") as stream:
            if stream.read(2) != b"MZ":
                raise RuntimeError("The portable output is not a Windows executable.")
        identity = staging / "SHA256-EXE.txt"
        identity.write_text(f"{sha256(exe)}  VaelenLoom.exe\n", encoding="ascii")
        bat = out / f"{args.label}-Windows-START_GAME.zip"
        portable = out / f"{args.label}-Windows-Portable-x64.zip"
        copy_zip(portable, [(exe, "VaelenLoom.exe"), (identity, identity.name), windows_notes])
        copy_zip(bat, [
            (ROOT / "START_GAME.bat", "START_GAME.bat"),
            (ROOT / "scripts" / "preview_build.py", "preview_build.py"),
            windows_notes,
            *[(path, "dist/" + path.relative_to(dist).as_posix()) for path in sorted(dist.rglob("*")) if path.is_file()],
        ])
    sums = out / "SHA256.txt"
    sums.write_text("".join(f"{sha256(path)}  {path.name}\n" for path in (bat, portable, exe)), encoding="ascii")
    for path in (bat, portable, exe):
        print(f"{path.name}: {path.stat().st_size} B, SHA256 {sha256(path)}")

if __name__ == "__main__":
    main()
