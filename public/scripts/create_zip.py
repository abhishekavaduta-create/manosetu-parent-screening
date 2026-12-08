import os
import shutil
import zipfile
import hashlib
from pathlib import Path

BASE_DIR = Path('/app/applet')
STAGING_DIR = BASE_DIR / 'ManoSetu_Multilingual_Screening_Handoff'
ZIP_ROOT = BASE_DIR / 'ManoSetu_Multilingual_Screening_Handoff.zip'
ZIP_PUBLIC = BASE_DIR / 'public' / 'ManoSetu_Multilingual_Screening_Handoff.zip'

print("=== 1. Copying Files ===")
os.system("python3 scripts/package_handoff.py")

print("\n=== 2. Generating Documentation ===")
os.system("python3 scripts/generate_docs.py")

print("\n=== 3. Validating Files in Staging Directory ===")
all_files = list(STAGING_DIR.rglob('*'))
file_list = [f for f in all_files if f.is_file()]
print(f"Total files in staging directory: {len(file_list)}")

empty_files = [f for f in file_list if f.stat().st_size == 0]
if empty_files:
    print(f"WARNING: Empty files found: {empty_files}")
else:
    print("Verification passed: No empty files found.")

print("\n=== 4. Creating ZIP Archive ===")
if ZIP_ROOT.exists():
    ZIP_ROOT.unlink()

with zipfile.ZipFile(ZIP_ROOT, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zipf:
    for file_path in file_list:
        # Relative path inside the zip file
        arcname = file_path.relative_to(BASE_DIR)
        zipf.write(file_path, arcname=arcname)
        # print(f"Added to zip: {arcname}")

print(f"Root ZIP created at: {ZIP_ROOT} (Size: {ZIP_ROOT.stat().st_size} bytes)")

# Copy to public folder for web download
ZIP_PUBLIC.parent.mkdir(parents=True, exist_ok=True)
shutil.copy2(ZIP_ROOT, ZIP_PUBLIC)
print(f"Public ZIP created at: {ZIP_PUBLIC} (Size: {ZIP_PUBLIC.stat().st_size} bytes)")

print("\n=== 5. Verifying ZIP Archive Integrity ===")
with zipfile.ZipFile(ZIP_ROOT, 'r') as zipf:
    test_result = zipf.testzip()
    if test_result is not None:
        print(f"ERROR: Corrupted file in zip: {test_result}")
    else:
        print("Zip integrity check passed: 100% OK, no CRC errors.")
    
    namelist = zipf.namelist()
    print(f"Total entries in ZIP archive: {len(namelist)}")

# Compute SHA-256 checksum
sha256 = hashlib.sha256()
with open(ZIP_ROOT, 'rb') as f:
    while chunk := f.read(8192):
        sha256.update(chunk)

print(f"SHA-256 Checksum: {sha256.hexdigest()}")
print("\nPackaging completed successfully!")
