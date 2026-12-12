#!/usr/bin/env python3
"""Build a reproducible snapshot of Amsterdam holiday-rental permit notices."""

import json
import csv
import io
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import date
from pathlib import Path

BASE = "https://repository.overheid.nl/sru"
AREA_BASE = "https://api.data.amsterdam.nl/v1/gebieden"
YEARS = range(2021, date.today().year + 1)
PAGE_SIZE = 500
BBGA_URL = "https://onderzoek.amsterdam.nl/statistieken/api/data/bbga/bbga.csv"


def get(url):
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "VerhuurBuur statistics/1.0"})
            with urllib.request.urlopen(request, timeout=90) as response:
                return response.read()
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)


def areas(kind):
    url = f"{AREA_BASE}/{kind}/?_format=geojson"
    return json.loads(get(url))["features"]


def name(element):
    return element.tag.rsplit("}", 1)[-1]


def first_text(element, target):
    for child in element.iter():
        if name(child) == target:
            return child.text
    return None


def records_for_year(year):
    query = (
        'c.product-area="officielepublicaties" AND dt.creator=="Amsterdam" '
        f'AND dt.modified>={year}-01-01 AND dt.modified<{year + 1}-01-01 '
        'AND dt.title="Besluit vakantieverhuur vergunning Verleend"'
    )
    start = 1
    total = None
    while total is None or start <= total:
        params = urllib.parse.urlencode({
            "operation": "searchRetrieve", "version": "1.2", "recordSchema": "gzd",
            "query": query, "maximumRecords": PAGE_SIZE, "startRecord": start,
        })
        root = ET.fromstring(get(f"{BASE}?{params}"))
        total = int(first_text(root, "numberOfRecords"))
        records = [element for element in root.iter() if name(element) == "record"]
        if not records and start <= total:
            raise RuntimeError(f"Empty SRU page for {year} at record {start}")
        yield total, records
        start += len(records)


def rings(geometry):
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"]]
    if geometry["type"] == "MultiPolygon":
        return geometry["coordinates"]
    return []


def inside_ring(point, ring):
    x, y = point
    inside = False
    previous = ring[-1]
    for current in ring:
        x1, y1 = previous
        x2, y2 = current
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
        previous = current
    return inside


def inside(point, geometry):
    for polygon in rings(geometry):
        if inside_ring(point, polygon[0]) and not any(inside_ring(point, hole) for hole in polygon[1:]):
            return True
    return False


def bounds(geometry):
    points = [point for polygon in rings(geometry) for ring in polygon for point in ring]
    return (min(p[0] for p in points), min(p[1] for p in points),
            max(p[0] for p in points), max(p[1] for p in points))


def locate(point, features):
    x, y = point
    for feature, (min_x, min_y, max_x, max_y) in features:
        if min_x <= x <= max_x and min_y <= y <= max_y and inside(point, feature["geometry"]):
            return feature
    return None


def coordinates(record):
    raw = first_text(record, "locatiepunt")
    if not raw:
        return None
    try:
        lat, lon = map(float, raw.split()[:2])
    except ValueError:
        return None
    if not (52.0 < lat < 53.0 and 4.5 < lon < 5.3):
        return None
    return lon, lat


def housing_stock():
    stock = defaultdict(dict)
    with urllib.request.urlopen(BBGA_URL, timeout=120) as response:
        rows = csv.DictReader(io.TextIOWrapper(response, encoding="utf-8-sig"))
        for row in rows:
            if row["variabele"] != "WVOORRBAG" or len(row["gebiedsCode"]) not in (2, 4):
                continue
            if not row["waarde"].isdigit():
                continue
            stock[row["gebiedsCode"]][row["jaar"]] = int(row["waarde"])
    return stock


def main(output):
    buurten = areas("buurten")
    wijken = areas("wijken")
    stadsdelen = areas("stadsdelen")
    current = lambda feature: feature["properties"].get("eindGeldigheid") is None
    buurten = [(f, bounds(f["geometry"])) for f in buurten if current(f)]
    wijk_by_id = {f["properties"]["identificatie"]: f["properties"] for f in wijken if current(f)}
    stadsdeel_by_id = {f["properties"]["identificatie"]: f["properties"] for f in stadsdelen if current(f)}
    counts = defaultdict(lambda: defaultdict(int))
    days = defaultdict(list)
    coverage = {}
    for year in YEARS:
        seen = set()
        total = located = missing_point = outside = 0
        for expected, records in records_for_year(year):
            total = expected
            for record in records:
                identifier = first_text(record, "identifier")
                if not identifier or identifier in seen:
                    continue
                seen.add(identifier)
                point = coordinates(record)
                if not point:
                    missing_point += 1
                    continue
                buurt = locate(point, buurten)
                if not buurt:
                    outside += 1
                    continue
                located += 1
                modified = date.fromisoformat(first_text(record, "modified")[:10])
                if modified.year != year:
                    raise ValueError(f"Unexpected modification date {modified} for {year}")
                props = buurt["properties"]
                counts[props["identificatie"]][year] += 1
                days[props["code"]].append(int(modified.strftime("%Y%m%d")))
            print(f"{year}: {len(seen)}/{total}", file=sys.stderr, flush=True)
        if len(seen) != total:
            raise RuntimeError(f"SRU returned {len(seen)} unique records, expected {total}, for {year}")
        coverage[str(year)] = {"sourceRecords": total, "located": located,
                               "missingCoordinates": missing_point, "outsideBoundaries": outside}
    rows = []
    for feature, _ in buurten:
        prop = feature["properties"]
        wijk = wijk_by_id.get(prop["ligtInWijkId"])
        stadsdeel = stadsdeel_by_id.get(wijk["ligtInStadsdeelId"]) if wijk else None
        if not wijk or not stadsdeel:
            raise RuntimeError(f"Missing parent area for {prop['naam']}")
        rows.append({"buurt": prop["naam"], "buurtCode": prop["code"],
                     "wijk": wijk["naam"], "wijkCode": wijk["code"],
                     "stadsdeel": stadsdeel["naam"],
                     "counts": {str(year): counts[prop["identificatie"]][year] for year in YEARS}})
    for row in rows:
        row["days"] = sorted(days[row["buurtCode"]])
    stock = housing_stock()
    snapshot = {"asOf": date.today().isoformat(), "years": list(YEARS),
                "coverage": coverage, "housingStock": stock, "rows": rows}
    Path(output).write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"Wrote {len(rows)} buurten to {output}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
