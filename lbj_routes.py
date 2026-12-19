"""Build the station-pair index from the CC BY 4.0 Chinese Railway GTFS release."""
import csv
import io
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

with zipfile.ZipFile(sys.argv[1]) as z:
    def read(name):
        with z.open(name+'.txt') as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig'))
    info=next(read('feed_info'))
    stations={row['stop_id']:row['stop_name'] for row in read('stops')}
    endpoints=defaultdict(list)
    for r in read('stop_times'):
        endpoints[r['trip_id']].append((int(r['stop_sequence']),stations[r['stop_id']]))
    dates=defaultdict(list)
    for r in read('calendar_dates'):
        if r['exception_type']=='1':
            dates[r['service_id']].append(r['date'])
    routes=defaultdict(list)
    for r in read('trips'):
        stops=endpoints[r['trip_id']]
        if len(stops)<2 or not dates[r['service_id']]:continue
        routes[r['trip_short_name']].append([r['service_id'],min(stops)[1],max(stops)[1]])
    result=dict(source=info['feed_publisher_url'],version=info['feed_version'],dates=dates,routes=routes)
    print(info['feed_version'],len(routes),'trains')
    (Path(__file__).parent/'docs/lbj-routes.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
