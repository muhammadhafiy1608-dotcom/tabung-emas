#!/usr/bin/env python3
"""Update harga.json with the GAP gold price from the Public Gold homepage.

    python3 scripts/harga_gap.py harga.json

Reads the "GOLD ACCUMULATION PROGRAM (24K) ... RM ___ = 1.0000 gram" line.
Writes the file only when the price or its date changed. A failed fetch or a
suspicious price leaves the file as it is, so the app keeps the last good price.
"""
import datetime
import html
import json
import re
import sys
import time
import urllib.request

PATH = sys.argv[1] if len(sys.argv) > 1 else 'harga.json'
PATTERN = re.compile(r'GOLD ACCUMULATION PROGRAM.{0,80}?Last updated\s*(\d{1,2}-[A-Za-z]{3}-\d{4}).{0,160}?RM\s*(\d[\d,]*(?:\.\d+)?)\s*=\s*1\.0+\s*gram')


def fetch():
    req = urllib.request.Request('https://publicgold.com.my/', headers={'User-Agent': 'Mozilla/5.0'})
    page = urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'ignore')
    text = re.sub(r'<script.*?</script>|<style.*?</style>', '', page, flags=re.S)
    text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', text)))
    m = PATTERN.search(text)
    if not m:
        raise ValueError('GAP price not found on the page')
    date = datetime.datetime.strptime(m.group(1), '%d-%b-%Y').date().isoformat()
    return float(m.group(2).replace(',', '')), date


def main():
    try:
        with open(PATH) as f:
            old = json.load(f)
    except (OSError, ValueError):
        old = {}
    try:
        price, date = fetch()
    except Exception as e:  # network or layout change: keep the last good price
        print('skip:', e)
        return 0
    if not 200 <= price <= 3000 or (old.get('value') and abs(price / old['value'] - 1) > 0.2):
        print('skip: suspicious price', price)
        return 0
    value = int(price) if price.is_integer() else price
    if old.get('value') == value and old.get('date') == date:
        print('unchanged', value, date)
        return 0
    with open(PATH, 'w') as f:
        json.dump({'value': value, 'date': date, 'at': int(time.time() * 1000), 'src': 'publicgold'}, f)
        f.write('\n')
    print('updated', value, date)
    return 0


if __name__ == '__main__':
    sys.exit(main())
