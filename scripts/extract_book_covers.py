#!/usr/bin/env python3
"""
Extract book covers from PDF and EPUB files.
Scans NAS folders, extracts covers, saves to project assets, creates mapping JSON.
"""

import os
import json
import re
import hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Dict, List, Optional, Tuple
import fitz  # PyMuPDF
from ebooklib import epub
from PIL import Image
import io

# Source folders to scan
SOURCE_FOLDERS = [
    "/Volumes/home/Drive/ebook up from glaxy to sync/EBOOKS",
    "/Volumes/home/Drive/ebook up from glaxy to sync/book68",
    "/Volumes/home/Drive/ebook up from glaxy to sync/eboox_books",
    "/Volumes/home/Drive/ebook up from glaxy to sync/PocketBook",
    "/Volumes/home/Drive/PDF FILES",
]

# Output directory
OUTPUT_DIR = Path("/Volumes/Datum/PROJECTAPP/The-Masters-of-Human-Knowledge/public/assets/images/book-covers")
MAPPING_FILE = OUTPUT_DIR / "book-covers-mapping.json"

# Supported extensions
PDF_EXT = {'.pdf'}
EPUB_EXT = {'.epub'}

# Max dimension for cover images
MAX_COVER_SIZE = (800, 1200)  # width, height
COVER_QUALITY = 85

# Global stats
stats = {
    'total': 0,
    'pdf': 0,
    'epub': 0,
    'extracted': 0,
    'failed': 0,
    'skipped': 0,
}


def sanitize_filename(name: str, max_length: int = 100) -> str:
    """Sanitize filename for filesystem compatibility."""
    # Remove invalid characters
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', '_', name)
    # Replace multiple spaces/underscores
    name = re.sub(r'[\s_]+', '_', name)
    # Trim
    name = name.strip('._')
    # Truncate
    if len(name) > max_length:
        name = name[:max_length].rstrip('._')
    return name or 'unnamed'


def get_file_hash(filepath: Path, length: int = 12) -> str:
    """Get short hash of file for uniqueness."""
    hasher = hashlib.md5()
    try:
        with open(filepath, 'rb') as f:
            # Read first and last chunks for speed
            f.seek(0)
            hasher.update(f.read(8192))
            file_size = f.seek(0, 2)
            if file_size > 8192:
                f.seek(-8192, 2)
                hasher.update(f.read(8192))
    except Exception:
        # Fallback: just hash the filename
        hasher.update(str(filepath).encode())
    return hasher.hexdigest()[:length]


def extract_pdf_cover(pdf_path: Path) -> Optional[Image.Image]:
    """Extract first page as cover from PDF."""
    try:
        doc = fitz.open(pdf_path)
        if doc.page_count == 0:
            doc.close()
            return None
        
        # Get first page
        page = doc[0]
        
        # Render at high DPI for quality
        mat = fitz.Matrix(2.0, 2.0)  # 2x zoom = ~144 DPI
        pix = page.get_pixmap(matrix=mat, alpha=False)
        
        # Convert to PIL Image
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        
        doc.close()
        return img
    except Exception as e:
        print(f"  [PDF Error] {pdf_path.name}: {e}")
        return None


def extract_epub_cover(epub_path: Path) -> Optional[Image.Image]:
    """Extract cover image from EPUB."""
    try:
        book = epub.read_epub(str(epub_path))
        
        # Try to get cover from metadata
        cover_id = None
        for meta in book.get_metadata('OPF', 'cover'):
            if meta and len(meta) > 0:
                cover_id = meta[0].get('content')
                break
        
        if cover_id:
            # Get cover item
            cover_item = book.get_item_with_id(cover_id)
            if cover_item and cover_item.content:
                img = Image.open(io.BytesIO(cover_item.content))
                return img.convert('RGB')
        
        # Fallback: find first image item
        for item in book.get_items_of_type(epub.ITEM_IMAGE):
            if item.content:
                img = Image.open(io.BytesIO(item.content))
                return img.convert('RGB')
        
        return None
    except Exception as e:
        print(f"  [EPUB Error] {epub_path.name}: {e}")
        return None


def resize_cover(img: Image.Image) -> Image.Image:
    """Resize cover to max dimensions maintaining aspect ratio."""
    img.thumbnail(MAX_COVER_SIZE, Image.Resampling.LANCZOS)
    return img


def save_cover(img: Image.Image, output_path: Path) -> bool:
    """Save cover as JPEG."""
    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        img.save(output_path, 'JPEG', quality=COVER_QUALITY, optimize=True)
        return True
    except Exception as e:
        print(f"  [Save Error] {output_path.name}: {e}")
        return False


def process_book_file(filepath: Path) -> Optional[Dict]:
    """Process a single book file and extract cover."""
    global stats
    
    ext = filepath.suffix.lower()
    is_pdf = ext in PDF_EXT
    is_epub = ext in EPUB_EXT
    
    if not (is_pdf or is_epub):
        return None
    
    # Generate clean book title from filename
    book_title = filepath.stem
    # Remove common prefixes/suffixes
    book_title = re.sub(r'^[\d\s\-_\.]+', '', book_title)
    book_title = re.sub(r'[_\-]?(pdf|epub|ebook|compress|convert)$', '', book_title, flags=re.IGNORECASE)
    book_title = book_title.strip(' _-.')
    
    if not book_title:
        book_title = filepath.stem
    
    # Create unique filename
    file_hash = get_file_hash(filepath)
    safe_title = sanitize_filename(book_title)
    cover_filename = f"{safe_title}_{file_hash}.jpg"
    cover_path = OUTPUT_DIR / cover_filename
    
    # Skip if already exists
    if cover_path.exists():
        stats['skipped'] += 1
        return {
            'source_file': str(filepath),
            'book_title': book_title,
            'cover_filename': cover_filename,
            'cover_path': f"/assets/images/book-covers/{cover_filename}",
            'file_type': 'pdf' if is_pdf else 'epub',
            'file_size': filepath.stat().st_size,
        }
    
    # Extract cover
    cover_img = None
    if is_pdf:
        stats['pdf'] += 1
        cover_img = extract_pdf_cover(filepath)
    else:
        stats['epub'] += 1
        cover_img = extract_epub_cover(filepath)
    
    if cover_img is None:
        stats['failed'] += 1
        return None
    
    # Resize and save
    cover_img = resize_cover(cover_img)
    if save_cover(cover_img, cover_path):
        stats['extracted'] += 1
        return {
            'source_file': str(filepath),
            'book_title': book_title,
            'cover_filename': cover_filename,
            'cover_path': f"/assets/images/book-covers/{cover_filename}",
            'file_type': 'pdf' if is_pdf else 'epub',
            'file_size': filepath.stat().st_size,
            'cover_dimensions': f"{cover_img.width}x{cover_img.height}",
        }
    else:
        stats['failed'] += 1
        return None


def scan_source_folders() -> List[Path]:
    """Scan all source folders for PDF and EPUB files."""
    all_files = []
    for folder in SOURCE_FOLDERS:
        folder_path = Path(folder)
        if folder_path.exists():
            for ext in ['*.pdf', '*.epub', '*.PDF', '*.EPUB']:
                all_files.extend(folder_path.rglob(ext))
        else:
            print(f"Folder not found: {folder}")
    return all_files


def main():
    global stats
    
    print("=" * 60)
    print("Book Cover Extractor")
    print("=" * 60)
    
    # Scan for files
    print("\nScanning source folders...")
    book_files = scan_source_folders()
    stats['total'] = len(book_files)
    print(f"Found {len(book_files)} book files")
    
    if not book_files:
        print("No files found!")
        return
    
    # Process files with thread pool
    print("\nExtracting covers...")
    mapping = []
    
    # Use ThreadPoolExecutor for I/O bound tasks
    max_workers = 4
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_file = {executor.submit(process_book_file, f): f for f in book_files}
        
        for i, future in enumerate(as_completed(future_to_file), 1):
            result = future.result()
            if result:
                mapping.append(result)
            
            # Progress
            if i % 50 == 0 or i == len(book_files):
                print(f"  Progress: {i}/{len(book_files)} | Extracted: {stats['extracted']} | Failed: {stats['failed']} | Skipped: {stats['skipped']}")
    
    # Save mapping
    print("\nSaving mapping file...")
    mapping_data = {
        'generated_at': __import__('datetime').datetime.now().isoformat(),
        'source_folders': SOURCE_FOLDERS,
        'total_files': stats['total'],
        'pdf_files': stats['pdf'],
        'epub_files': stats['epub'],
        'covers_extracted': stats['extracted'],
        'covers_failed': stats['failed'],
        'covers_skipped': stats['skipped'],
        'books': mapping,
    }
    
    with open(MAPPING_FILE, 'w', encoding='utf-8') as f:
        json.dump(mapping_data, f, ensure_ascii=False, indent=2)
    
    # Print summary
    print("\n" + "=" * 60)
    print("EXTRACTION COMPLETE")
    print("=" * 60)
    print(f"Total files scanned: {stats['total']}")
    print(f"  PDF: {stats['pdf']}")
    print(f"  EPUB: {stats['epub']}")
    print(f"Covers extracted: {stats['extracted']}")
    print(f"Covers failed: {stats['failed']}")
    print(f"Covers skipped (exist): {stats['skipped']}")
    print(f"Mapping saved to: {MAPPING_FILE}")
    print(f"Covers saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()