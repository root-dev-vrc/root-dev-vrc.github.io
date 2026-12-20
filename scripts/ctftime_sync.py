#!/usr/bin/env python3
"""Pull root/dev/vrc's results from the CTFtime API into ctftime.json.

Run by .github/workflows/ctftime-sync.yml on a schedule. Standard library only.
Results already in ctftime.json are kept, so older years survive even though
only recent years are re-fetched each run.
"""
import datetime as dt
import json
import pathlib
import sys
import time
import urllib.request

TEAM_ID = 458689
FIRST_YEAR = 2026          # first season the team played on CTFtime
YEARS_BACK = 1             # re-fetch the current year and this many before it
OUT = pathlib.Path(__file__).resolve().parent.parent / "ctftime.json"
UA = "root-dev-vrc.github.io results sync"


def get(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            print(f"  {url}: {e}", file=sys.stderr)
            time.sleep(5 * (i + 1))
    raise SystemExit(f"giving up on {url}")


def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    results = {str(r["event_id"]): r for r in old.get("results", [])}

    now = dt.datetime.now(dt.timezone.utc)
    for year in range(max(FIRST_YEAR, now.year - YEARS_BACK), now.year + 1):
        print(f"fetching {year}…")
        for eid, ev in get(f"https://ctftime.org/api/v1/results/{year}/").items():
            for s in ev.get("scores", []):
                if s.get("team_id") == TEAM_ID:
                    results[str(eid)] = {
                        "event_id": int(eid),
                        "event": ev.get("title", f"event {eid}"),
                        "date": dt.datetime.fromtimestamp(ev["time"], dt.timezone.utc).strftime("%Y-%m-%d") if ev.get("time") else "",
                        "place": s.get("place"),
                        "of": len(ev["scores"]),
                        "points": round(float(s.get("points") or 0), 2),
                        "link": f"https://ctftime.org/event/{eid}",
                    }

    team = get(f"https://ctftime.org/api/v1/teams/{TEAM_ID}/")
    rating = (team.get("rating") or {}).get(str(now.year)) or {}

    data = {
        "team_id": TEAM_ID,
        "season": now.year,
        "rating_place": rating.get("rating_place"),
        "rating_points": rating.get("rating_points"),
        "country_place": rating.get("country_place"),
        "results": sorted(results.values(), key=lambda r: r["date"], reverse=True),
    }
    # Only bump "updated" when something actually changed, so the workflow doesn't commit every day.
    unchanged = {k: v for k, v in old.items() if k != "updated"} == data
    data["updated"] = old.get("updated") if unchanged else now.strftime("%Y-%m-%dT%H:%MZ")
    OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(data['results'])} results, {'no change' if unchanged else 'updated'}")


if __name__ == "__main__":
    main()
