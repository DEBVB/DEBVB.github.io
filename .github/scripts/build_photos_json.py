#!/usr/bin/env python3
"""Write photos/photos.json, the list the homepage slideshow and news posts read.

Two sources:
  * photos/drive/drive.json, written by sync_drive_photos.py from the Google
    Drive folder. These come first, newest date first, and carry the date
    and album (folder name) that news posts match on.
  * images committed straight into photos/ (the original way to add
    slideshow photos). Hand-written alt text for these is kept.
"""

import json
import os
import re

PHOTOS = 'photos'
MANIFEST = os.path.join(PHOTOS, 'photos.json')
DRIVE_STATE = os.path.join(PHOTOS, 'drive', 'drive.json')
IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}
TEAM = 'Downingtown East Cougars boys volleyball'
DEFAULT_ALT = TEAM + ' match action'


def album_title(album):
    """Folder name without dates, for alt text: "2026-11-23 Open Gym" → "Open Gym"."""
    s = re.sub(r'(?<!\d)\d{4}[-_. ]\d{1,2}[-_. ]\d{1,2}(?!\d)', ' ', album)
    s = re.sub(r'(?<!\d)\d{1,2}[-_. ]\d{1,2}(?:[-_. ](?:\d{4}|\d{2}))?(?!\d)', ' ', s)
    s = re.sub(r'(?i)\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s*\d{1,2}'
               r'(?:st|nd|rd|th)?(?:,?\s*\d{4})?(?!\d)', ' ', s)
    return re.sub(r'\s+', ' ', s).strip(' -_·,()')


def main():
    existing = {}
    try:
        with open(MANIFEST) as f:
            for e in json.load(f):
                if e.get('src') and e.get('alt'):
                    existing[e['src']] = e['alt']
    except (OSError, ValueError):
        pass

    entries = []

    try:
        with open(DRIVE_STATE) as f:
            drive = json.load(f)
    except (OSError, ValueError):
        drive = []
    for p in drive:
        title = album_title(p.get('album', ''))
        alt = p.get('description') or (f'{title}: {TEAM}' if title else DEFAULT_ALT)
        e = {
            'src': f'/photos/drive/{p["file"]}',
            'thumb': f'/photos/drive/t/{p["file"]}',
            'alt': alt,
        }
        if p.get('w') and p.get('h'):
            e['w'], e['h'] = p['w'], p['h']
        if p.get('date'):
            e['date'] = p['date']
        if p.get('album'):
            e['album'] = p['album']
        entries.append(e)

    for fname in sorted(os.listdir(PHOTOS), reverse=True):
        if os.path.splitext(fname)[1].lower() in IMAGE_EXTS:
            src = f'/photos/{fname}'
            entries.append({'src': src, 'alt': existing.get(src, DEFAULT_ALT)})

    with open(MANIFEST, 'w') as f:
        json.dump(entries, f, indent=2)
        f.write('\n')
    print(f'Wrote {len(entries)} entries to {MANIFEST} ({len(drive)} from Google Drive)')


if __name__ == '__main__':
    main()
