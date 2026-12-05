#!/usr/bin/env python3
"""
Consolidate all ebooks (PDF/EPUB) from multiple NAS folders into one location,
removing duplicates based on file content hash.
"""

import os
import hashlib
import shutil
from pathlib import Path
from collections import defaultdict
import json

# Source folders to scan for ebooks
SOURCE_FOLDERS = [
    "/Volumes/home/Drive/ebook up from glaxy to sync",
    "/Volumes/home/Drive/booksync",
    "/Volumes/home/Drive/PDF FILES",
    "/Volumes/home/Drive/MACPRO14 SYNC/EBOOKS",
    "/Volumes/home/Drive/MACPRO14 SYNC/New eBook",
    "/Volumes/Datum/Documents",
    "/Volumes/Datum/Downloads",
    "/Volumes/Datum/Drivevault",
]

# Destination folder
DEST_FOLDER = Path("/Volumes/home/Drive/Consolidated_Ebooks")

# File extensions to process
EXTENSIONS = {'.pdf', '.epub', '.PDF', '.EPUB'}

# Minimum file size (bytes) - skip tiny files
MIN_FILE_SIZE = 1024  # 1KB

# Maximum file size (bytes) - skip huge files (optional)
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB


def get_file_hash(filepath: Path, chunk_size: int = 8192) -> str:
    """Calculate SHA256 hash of file content."""
    hasher = hashlib.sha256()
    try:
        with open(filepath, 'rb') as f:
            while chunk := f.read(chunk_size):
                hasher.update(chunk)
        return hasher.hexdigest()
    except Exception as e:
        print(f"  [Hash Error] {filepath.name}: {e}")
        return ""


def scan_ebooks() -> list:
    """Scan all source folders for ebook files."""
    ebook_files = []
    
    for folder in SOURCE_FOLDERS:
        folder_path = Path(folder)
        if not folder_path.exists():
            print(f"Folder not found: {folder}")
            continue
        
        print(f"Scanning: {folder}")
        count = 0
        for ext in EXTENSIONS:
            for filepath in folder_path.rglob(f"*{ext}"):
                try:
                    size = filepath.stat().st_size
                    if MIN_FILE_SIZE <= size <= MAX_FILE_SIZE:
                        ebook_files.append(filepath)
                        count += 1
                except Exception as e:
                    print(f"  [Stat Error] {filepath}: {e}")
        print(f"  Found {count} files")
    
    return ebook_files


def consolidate_ebooks(ebook_files: list) -> dict:
    """Consolidate ebooks, removing duplicates by hash."""
    # Group by hash
    hash_groups = defaultdict(list)
    
    print("\nCalculating hashes...")
    for i, filepath in enumerate(ebook_files, 1):
        file_hash = get_file_hash(filepath)
        if file_hash:
            hash_groups[file_hash].append(filepath)
        
        if i % 100 == 0:
            print(f"  Processed {i}/{len(ebook_files)} files")
    
    print(f"\nTotal unique hashes: {len(hash_groups)}")
    
    # Create destination folder
    DEST_FOLDER.mkdir(parents=True, exist_ok=True)
    
    # Copy unique files
    stats = {
        'total_files': len(ebook_files),
        'unique_files': 0,
        'duplicates_removed': 0,
        'copied': 0,
        'skipped': 0,
        'errors': 0,
        'hash_groups': {},
    }
    
    mapping = {}
    
    for file_hash, files in hash_groups.items():
        # Pick the "best" file (largest, or first if same size)
        best_file = max(files, key=lambda f: f.stat().st_size)
        
        # Create clean filename
        original_name = best_file.name
        # Remove duplicate indicators
        clean_name = original_name
        clean_name = clean_name.replace(' (deleted ', '_').replace(')', '')
        clean_name = clean_name.replace(' (1)', '').replace(' (2)', '')
        clean_name = clean_name.replace(' (3)', '').replace(' (4)', '')
        clean_name = clean_name.replace(' (5)', '')
        
        # Ensure unique filename in destination
        dest_path = DEST_FOLDER / clean_name
        counter = 1
        while dest_path.exists():
            stem = dest_path.stem
            suffix = dest_path.suffix
            dest_path = DEST_FOLDER / f"{stem}_{counter}{suffix}"
            counter += 1
        
        # Copy file
        try:
            shutil.copy2(best_file, dest_path)
            stats['copied'] += 1
            stats['unique_files'] += 1
            
            # Record mapping
            mapping[file_hash] = {
                'dest_file': str(dest_path),
                'dest_filename': dest_path.name,
                'original_files': [str(f) for f in files],
                'best_file': str(best_file),
                'file_size': best_file.stat().st_size,
                'extension': best_file.suffix.lower(),
            }
            
            if len(files) > 1:
                stats['duplicates_removed'] += len(files) - 1
                print(f"  Duplicate group ({len(files)} files): {clean_name}")
                for f in files:
                    if f != best_file:
                        print(f"    - Removed: {f}")
        
        except Exception as e:
            stats['errors'] += 1
            print(f"  [Copy Error] {best_file.name}: {e}")
    
    stats['hash_groups'] = mapping
    return stats


def save_report(stats: dict):
    """Save consolidation report."""
    report_path = DEST_FOLDER / "consolidation_report.json"
    with open(report_path, 'w', encoding='utf-8') as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)
    print(f"\nReport saved to: {report_path}")
    
    # Also save a simple text summary
    summary_path = DEST_FOLDER / "CONSOLIDATION_SUMMARY.txt"
    with open(summary_path, 'w', encoding='utf-8') as f:
        f.write("EBOOK CONSOLIDATION SUMMARY\n")
        f.write("=" * 50 + "\n\n")
        f.write(f"Total files scanned: {stats['total_files']}\n")
        f.write(f"Unique files kept: {stats['unique_files']}\n")
        f.write(f"Duplicates removed: {stats['duplicates_removed']}\n")
        f.write(f"Files copied: {stats['copied']}\n")
        f.write(f"Errors: {stats['errors']}\n")
        f.write(f"\nDestination: {DEST_FOLDER}\n")
        f.write(f"\nAll unique books are now in: {DEST_FOLDER}\n")
        f.write("Duplicates have been removed based on file content (SHA256 hash).\n")


def main():
    print("=" * 60)
    print("Ebook Consolidation Tool")
    print("=" * 60)
    print(f"Destination: {DEST_FOLDER}")
    print(f"Source folders: {len(SOURCE_FOLDERS)}")
    
    # Scan for ebooks
    print("\nScanning for ebooks...")
    ebook_files = scan_ebooks()
    print(f"\nTotal ebook files found: {len(ebook_files)}")
    
    if not ebook_files:
        print("No ebooks found!")
        return
    
    # Consolidate
    print("\nConsolidating (removing duplicates)...")
    stats = consolidate_ebooks(ebook_files)
    
    # Save report
    save_report(stats)
    
    # Print summary
    print("\n" + "=" * 60)
    print("CONSOLIDATION COMPLETE")
    print("=" * 60)
    print(f"Total files scanned: {stats['total_files']}")
    print(f"Unique files kept: {stats['unique_files']}")
    print(f"Duplicates removed: {stats['duplicates_removed']}")
    print(f"Files copied: {stats['copied']}")
    print(f"Errors: {stats['errors']}")
    print(f"\nAll ebooks consolidated to: {DEST_FOLDER}")
    print(f"Report: {DEST_FOLDER}/consolidation_report.json")


if __name__ == "__main__":
    main()