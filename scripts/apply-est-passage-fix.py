#!/usr/bin/env python3
"""Apply a privately reviewed EST passage manifest to an exported locked bundle."""
import argparse
import hashlib
import json
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('bundle', type=Path)
p.add_argument('manifest', type=Path)
p.add_argument('output', type=Path)
a = p.parse_args()
source = a.bundle.read_bytes()
manifest = json.loads(a.manifest.read_text(encoding='utf-8'))
if hashlib.sha256(source).hexdigest() != manifest['bundle_sha256']:
    p.error('Locked bundle has changed. Review the changes against the current bundle first.')
head, tail = source.decode('utf-8').split('window.__estPathFull = ', 1)
json_part, foot = tail.rsplit('};', 1)
data = json.loads(json_part+'}')
for id, passage in manifest['questions'].items():
    data['questions'][id]['passage'] = passage
for id, passage in manifest['worked_examples'].items():
    data['lessons'][id]['worked']['passage'] = passage
a.output.mkdir(parents=True, exist_ok=True)
(a.output/'est-locked.js').write_text(head+'window.__estPathFull = '+json.dumps(data, ensure_ascii=False, indent=1)+';'+foot, encoding='utf-8')
(a.output/'homework-data.json').write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
