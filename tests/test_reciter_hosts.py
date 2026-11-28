# -*- coding: utf-8 -*-
"""Every Quran reciter's audio host must be allowed by the site's CSP.

The website only plays audio from hosts listed in `media-src` in
docs/index.html. A reciter whose server is missing from that list does not
show an error anywhere a visitor would see: the play button just does nothing.
Adding a reciter is a normal edit to docs/assets/reciters.json; remembering
the second edit in a different file is not, so this checks it.

Also checks the shape the web app and the desktop app both rely on: unique
ids, https servers ending in "/", and real surah numbers.

Run: python3 tests/test_reciter_hosts.py
"""

import fnmatch
import io
import json
import os
import re
import sys
from urllib.parse import urlparse

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECITERS = os.path.join(REPO, "docs", "assets", "reciters.json")
SITE = os.path.join(REPO, "docs", "index.html")


def media_src_hosts():
    with io.open(SITE, encoding="utf-8") as f:
        html = f.read()
    match = re.search(r"media-src ([^;\"]*)", html)
    if not match:
        raise SystemExit("FAIL: no media-src directive in docs/index.html")
    return [urlparse(token).hostname for token in match.group(1).split()
            if token.startswith("https://")]


def allowed(host, patterns):
    # CSP's "*." matches one or more subdomain labels, never the bare domain.
    for pattern in patterns:
        if pattern.startswith("*."):
            if host.endswith(pattern[1:]) and host != pattern[2:]:
                return True
        elif fnmatch.fnmatchcase(host, pattern):
            return True
    return False


def main():
    with io.open(RECITERS, encoding="utf-8") as f:
        reciters = json.load(f)["reciters"]
    patterns = media_src_hosts()
    fails = []
    seen = set()

    for r in reciters:
        rid = r.get("id", "?")
        if rid in seen:
            fails.append(f"{rid}: duplicate id")
        seen.add(rid)
        for key in ("id", "sheikh", "mushaf", "server"):
            if not r.get(key):
                fails.append(f"{rid}: missing {key}")
        server = r.get("server", "")
        parsed = urlparse(server)
        if parsed.scheme != "https" or not server.endswith("/"):
            fails.append(f"{rid}: server must be https and end in '/': {server}")
        elif not allowed(parsed.hostname, patterns):
            fails.append(f"{rid}: host {parsed.hostname} is not in media-src")
        for n in r.get("surahs", []):
            if not (isinstance(n, int) and 1 <= n <= 114):
                fails.append(f"{rid}: bad surah number {n!r}")

    if fails:
        print("\n".join("FAIL: " + f for f in fails))
        sys.exit(1)
    print(f"ALL PASS ({len(reciters)} reciters)")


if __name__ == "__main__":
    main()
