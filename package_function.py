from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent
files = [
    root / "index.js",
    *(root / "src").rglob("*"),
    root / "consultants.json",
    root / "package.json",
    root / "package-lock.json",
]

with ZipFile(root / "function.zip", "w", ZIP_DEFLATED) as archive:
    for path in files:
        if path.is_file():
            archive.write(path, path.relative_to(root).as_posix())
