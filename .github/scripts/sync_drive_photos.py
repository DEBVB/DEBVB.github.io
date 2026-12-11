#!/usr/bin/env python3
"""Copy the team's Google Drive photo folder into photos/drive/.

Run by .github/workflows/update-photos.yml every hour. It lists every image in
the Drive folder (subfolders included), downloads new or changed ones, shrinks
them for the web, and deletes local copies of photos that were removed from
Drive. build_photos_json.py then turns photos/drive/drive.json into the
site's photos/photos.json.

Environment:
  DRIVE_API_KEY    Google Cloud API key with the Drive API enabled
  DRIVE_FOLDER_ID  ID of the shared "Volleyball Photos" folder (the folder must
                   be shared as "Anyone with the link can view")

Each photo gets a date, used to put it with the News post of the same date:
  1. a date in the name of the folder it sits in (closest folder first),
     e.g. "2026-11-23 Open Gym", "11-23-2026 Open Gym", "Nov 23 Open Gym";
  2. otherwise a date in the file name, e.g. "2026-11-23 serve.jpg";
  3. otherwise the date the camera recorded when the photo was taken.
Files and folders whose names start with "_" are skipped, so a folder named
"_not on site" keeps photos in Drive without publishing them.

Drive file IDs never reach the repo (which is public): local files are named
by a hash of the ID, and photos are re-encoded, which drops camera metadata
such as GPS location.
"""

import datetime as dt
import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

try:  # iPhone photos are often HEIC
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

API = 'https://www.googleapis.com/drive/v3/files'
OUT_DIR = os.path.join('photos', 'drive')
THUMB_DIR = os.path.join(OUT_DIR, 't')
STATE = os.path.join(OUT_DIR, 'drive.json')
FULL_EDGE = 1600   # long edge of the full-size photo, as the README asks
THUMB_EDGE = 640   # long edge of the grid thumbnail on news posts
FOLDER = 'application/vnd.google-apps.folder'
SKIP_EXT = {'.mov', '.mp4', '.m4v', '.avi', '.gif'}

MONTHS = {m: i + 1 for i, m in enumerate(
    ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'])}


# ── Dates in names ───────────────────────────────────────────────────────────

def _make(y, m, d):
    try:
        y = int(y)
        if y < 100:
            y += 2000
        if not 2000 <= y <= 2100:
            return None
        return dt.date(y, int(m), int(d))
    except (TypeError, ValueError):
        return None


def date_in_name(name, default_year=None):
    """First date written in a file or folder name, or None.

    Dates with no year (e.g. "11-23 Open Gym", "Nov 23") use default_year and
    are only tried when one is given.
    """
    s = name.lower()
    for rx, order in (
        (r'(?<!\d)(\d{4})[-_. ](\d{1,2})[-_. ](\d{1,2})(?!\d)', 'ymd'),
        (r'(?<!\d)(\d{1,2})[-_. ](\d{1,2})[-_. ](\d{4}|\d{2})(?!\d)', 'mdy'),
    ):
        for m in re.finditer(rx, s):
            a, b, c = m.groups()
            d = _make(a, b, c) if order == 'ymd' else _make(c, a, b)
            if d:
                return d
    for m in re.finditer(
            r'\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})(?:st|nd|rd|th)?'
            r'(?:,?\s*(\d{4}))?(?!\d)', s):
        mon, day, year = m.groups()
        year = year or default_year
        if year:
            d = _make(year, MONTHS[mon[:3]], day)
            if d:
                return d
    if default_year:
        for m in re.finditer(r'(?<!\d)(\d{1,2})[-_.](\d{1,2})(?![-_.]?\d)', s):
            d = _make(default_year, m.group(1), m.group(2))
            if d:
                return d
    return None


def camera_date(meta):
    t = (meta.get('imageMediaMetadata') or {}).get('time') or ''
    m = re.match(r'(\d{4}):(\d{2}):(\d{2})', t)
    return _make(*m.groups()) if m else None


def photo_date(meta, folders):
    """folders: names from the top folder down to the photo's own folder."""
    cam = camera_date(meta)
    year_folder = next((f for f in reversed(folders) if re.fullmatch(r'\d{4}', f.strip())), None)
    created = (meta.get('createdTime') or '')[:4]
    default_year = (cam.year if cam else None) or year_folder or created or None
    for f in reversed(folders):
        d = date_in_name(f, default_year)
        if d:
            return d
    return date_in_name(os.path.splitext(meta['name'])[0]) or cam


# ── Drive API ────────────────────────────────────────────────────────────────

def _get(url, key, binary=False):
    sep = '&' if '?' in url else '?'
    url = url + sep + 'key=' + urllib.parse.quote(key)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                data = r.read()
                return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(2 ** attempt * 5)
                continue
            body = e.read().decode('utf-8', 'replace')[:400]
            raise SystemExit(f'Drive API error {e.code}: {body}')
        except urllib.error.URLError:
            if attempt < 3:
                time.sleep(2 ** attempt * 5)
                continue
            raise


def list_children(folder_id, key):
    q = f"'{folder_id}' in parents and trashed = false"
    fields = ('nextPageToken,files(id,name,mimeType,md5Checksum,createdTime,description,'
              'imageMediaMetadata(time))')
    token, out = None, []
    while True:
        params = {'q': q, 'fields': fields, 'pageSize': '1000'}
        if token:
            params['pageToken'] = token
        res = _get(API + '?' + urllib.parse.urlencode(params), key)
        out.extend(res.get('files', []))
        token = res.get('nextPageToken')
        if not token:
            return out


def walk(folder_id, key, folders=()):
    """Yield (file metadata, folder names) for every image under the folder."""
    for f in list_children(folder_id, key):
        if f['name'].startswith('_'):
            continue
        if f['mimeType'] == FOLDER:
            yield from walk(f['id'], key, folders + (f['name'],))
        elif f['mimeType'].startswith('image/') and \
                os.path.splitext(f['name'])[1].lower() not in SKIP_EXT:
            yield f, list(folders)


# ── Images ───────────────────────────────────────────────────────────────────

def save_resized(data, full_path, thumb_path):
    """Write the full-size and thumbnail JPEGs; return (width, height) of the full one."""
    with Image.open(io.BytesIO(data)) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode != 'RGB':
            im = im.convert('RGB')
        full = im.copy()
        full.thumbnail((FULL_EDGE, FULL_EDGE), Image.LANCZOS)
        full.save(full_path, 'JPEG', quality=82, optimize=True, progressive=True)
        thumb = im.copy()
        thumb.thumbnail((THUMB_EDGE, THUMB_EDGE), Image.LANCZOS)
        thumb.save(thumb_path, 'JPEG', quality=78, optimize=True, progressive=True)
        return full.size


def local_name(file_id):
    return hashlib.sha256(file_id.encode()).hexdigest()[:16] + '.jpg'


def main():
    key = os.environ.get('DRIVE_API_KEY', '').strip()
    root = os.environ.get('DRIVE_FOLDER_ID', '').strip()
    if not key or not root:
        print('DRIVE_API_KEY / DRIVE_FOLDER_ID not set: skipping the Drive sync.')
        return

    os.makedirs(THUMB_DIR, exist_ok=True)
    try:
        with open(STATE) as f:
            state = {p['file']: p for p in json.load(f)}
    except (OSError, ValueError):
        state = {}

    found = list(walk(root, key))
    if not found and state:
        # An empty listing with photos on record is far more likely a sharing
        # or API problem than an emptied folder: keep what the site has.
        sys.exit('Drive listing came back empty; keeping the current photos. '
                 'Check that the folder is still shared "Anyone with the link".')

    new_state, added, changed, failed = {}, 0, 0, 0
    for meta, folders in found:
        name = local_name(meta['id'])
        full_path = os.path.join(OUT_DIR, name)
        thumb_path = os.path.join(THUMB_DIR, name)
        old = state.get(name)
        d = photo_date(meta, folders)
        album = next((f for f in reversed(folders) if not re.fullmatch(r'\d{4}', f.strip())), '')
        entry = {
            'file': name,
            'md5': meta.get('md5Checksum', ''),
            'date': d.isoformat() if d else '',
            'album': album,
            'description': (meta.get('description') or '').strip(),
        }
        fresh = old and old.get('md5') == entry['md5'] and \
            os.path.exists(full_path) and os.path.exists(thumb_path)
        if fresh:
            entry['w'], entry['h'] = old.get('w'), old.get('h')
        else:
            try:
                data = _get(f'{API}/{meta["id"]}?alt=media', key, binary=True)
                entry['w'], entry['h'] = save_resized(data, full_path, thumb_path)
            except SystemExit:
                raise
            except Exception as e:  # one unreadable file shouldn't stop the rest
                print(f'  skipped one file in "{"/".join(folders) or "top folder"}": {e}')
                failed += 1
                if old:
                    new_state[name] = old
                continue
            if old:
                changed += 1
            else:
                added += 1
        new_state[name] = entry

    removed = 0
    for name in set(state) - set(new_state):
        for p in (os.path.join(OUT_DIR, name), os.path.join(THUMB_DIR, name)):
            if os.path.exists(p):
                os.remove(p)
        removed += 1

    entries = sorted(new_state.values(), key=lambda e: (e['date'] or '0000', e['file']), reverse=True)
    with open(STATE, 'w') as f:
        json.dump(entries, f, indent=2)
        f.write('\n')
    print(f'Drive: {len(entries)} photos ({added} new, {changed} updated, {removed} removed, '
          f'{failed} unreadable).')


if __name__ == '__main__':
    main()
