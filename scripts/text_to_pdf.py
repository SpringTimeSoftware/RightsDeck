# -*- coding: utf-8 -*-
import textwrap
from pathlib import Path

INPUT = Path('roadmap_full.txt')
OUTPUT = Path('roadmap_full.pdf')

# Simple PDF writer for ASCII text using Helvetica.
# Limitations: no Unicode and no advanced layout.

text = INPUT.read_text(encoding='utf-8')

# Ensure ASCII-safe output; replace unsupported characters.
text = text.replace('–', '-').replace('—', '-').replace('“', '"').replace('”', '"')

lines = []
for raw in text.splitlines():
    if not raw.strip():
        lines.append('')
        continue
    wrapped = textwrap.wrap(raw, width=90, break_long_words=False, break_on_hyphens=False)
    lines.extend(wrapped if wrapped else [''])

LINES_PER_PAGE = 45
pages = [lines[i:i + LINES_PER_PAGE] for i in range(0, len(lines), LINES_PER_PAGE)]

objects = []

def add_obj(obj_str):
    objects.append(obj_str)
    return len(objects)

# Font object
font_obj_id = add_obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')

# Page content + page objects
page_obj_ids = []
for page_lines in pages:
    # Build content stream
    content_lines = []
    content_lines.append('BT')
    content_lines.append('/F1 11 Tf')
    content_lines.append('14 TL')
    content_lines.append('72 756 Td')
    for line in page_lines:
        safe = line.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')
        content_lines.append(f'({safe}) Tj')
        content_lines.append('T*')
    content_lines.append('ET')
    content = '\n'.join(content_lines)
    content_bytes = content.encode('latin-1', errors='replace')
    stream = f"<< /Length {len(content_bytes)} >>\nstream\n{content}\nendstream"
    content_obj_id = add_obj(stream)

    page_obj = (
        f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        f"/Resources << /Font << /F1 {font_obj_id} 0 R >> >> "
        f"/Contents {content_obj_id} 0 R >>"
    )
    page_obj_id = add_obj(page_obj)
    page_obj_ids.append(page_obj_id)

# Pages object (id 2)
pages_kids = ' '.join([f'{pid} 0 R' for pid in page_obj_ids])
pages_obj = f"<< /Type /Pages /Kids [ {pages_kids} ] /Count {len(page_obj_ids)} >>"
# Insert Pages object as object 2
objects.insert(1, pages_obj)

# Catalog object (must be object 1)
catalog_obj = "<< /Type /Catalog /Pages 2 0 R >>"
objects.insert(0, catalog_obj)

# Build PDF with xref
pdf_parts = []
pdf_parts.append('%PDF-1.4\n')

offsets = [0]  # xref requires object 0

current_offset = len(''.join(pdf_parts).encode('latin-1'))
for i, obj in enumerate(objects, start=1):
    obj_header = f"{i} 0 obj\n"
    obj_footer = "\nendobj\n"
    obj_bytes = (obj_header + obj + obj_footer).encode('latin-1', errors='replace')
    offsets.append(current_offset)
    pdf_parts.append(obj_header)
    pdf_parts.append(obj)
    pdf_parts.append(obj_footer)
    current_offset += len(obj_bytes)

xref_offset = current_offset
pdf_parts.append('xref\n')
pdf_parts.append(f'0 {len(offsets)}\n')
pdf_parts.append('0000000000 65535 f \n')
for off in offsets[1:]:
    pdf_parts.append(f'{off:010d} 00000 n \n')

pdf_parts.append('trailer\n')
pdf_parts.append(f'<< /Size {len(offsets)} /Root 1 0 R >>\n')
pdf_parts.append('startxref\n')
pdf_parts.append(f'{xref_offset}\n')
pdf_parts.append('%%EOF\n')

OUTPUT.write_bytes(''.join(pdf_parts).encode('latin-1', errors='replace'))
print(f'Wrote {OUTPUT.resolve()}')
