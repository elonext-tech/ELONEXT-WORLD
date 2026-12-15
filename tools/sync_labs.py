#!/usr/bin/env python3
"""Export public AI-LABS metadata used by EloNext World.

Reads a local checkout of elonext-tech/AI-LABS and writes two files:

  src/data/labs.json    departments, agents, skill names and verifiable counts
  public/data/skills.json  skill titles and short descriptions for the in-browser router

Only public catalog metadata is exported (names, titles, first sentence of each
description, scores). Skill procedures, agent instructions and orchestration
code are not copied.

Usage: python3 tools/sync_labs.py /path/to/AI-LABS [--quality]

--quality also runs scripts/quality7.py (about 3 minutes) and stores its summary.
"""
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def first_sentence(text, limit=220):
    text = re.split(r"\s+Não use\b|\s+Do not use\b", text)[0].strip()
    if len(text) > limit:
        text = text[:limit].rsplit(" ", 1)[0].rstrip(",;:") + "…"
    return text


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        sys.exit(__doc__)
    labs = Path(args[0]).resolve()
    previous = ROOT / "src/data/labs.json"
    quality = json.loads(previous.read_text()).get("quality7") if previous.exists() else None
    if "--quality" in sys.argv:
        out = subprocess.run([sys.executable, "scripts/quality7.py"], cwd=labs,
                             capture_output=True, text=True, check=True).stdout
        quality = json.loads(out.strip().splitlines()[-1])
    catalog = json.loads((labs / "catalog.json").read_text())
    depts = json.loads((labs / "orchestration/departments.json").read_text())
    audit = json.loads((labs / "docs/skills/quality/audit.json").read_text())["skills"]
    commit = subprocess.run(["git", "-C", str(labs), "rev-parse", "--short", "HEAD"],
                            capture_output=True, text=True, check=True).stdout.strip()
    date = subprocess.run(["git", "-C", str(labs), "log", "-1", "--format=%cs"],
                          capture_output=True, text=True, check=True).stdout.strip()

    skills_dir = labs / "skills"
    own = {}
    for item in catalog:
        if item["category"] != "skills" or item["author"] != "EloNext":
            continue
        meta = (skills_dir / item["name"] / "SKILL.md")
        dept = None
        if meta.exists():
            m = re.search(r'^\s*department:\s*"?([a-z]+)"?', meta.read_text(), re.M)
            dept = m.group(1) if m else None
        own[item["name"]] = {
            "name": item["name"],
            "title": item["title"],
            "dept": dept,
            "pt": first_sentence(item["description"]["pt"]),
        }

    counts = Counter(i["category"] for i in catalog)
    third_party = sum(1 for i in catalog if i["category"] == "skills" and i["author"] != "EloNext")
    status = Counter(i["status"] for i in catalog)
    findings = sum(len(v.get("findings", [])) for v in audit.values())
    fixed = sum(1 for v in audit.values() for f in v.get("findings", []) if f.get("fixed"))
    tests = sum(len(re.findall(r"^\s*def test_", p.read_text(), re.M)) for p in (labs / "tests").glob("test_*.py"))

    departments = []
    for d in sorted(depts["departments"], key=lambda d: d["order"]):
        roles = {role: name for name, role in d["agents"].items()}
        departments.append({
            "id": d["id"],
            "order": d["order"],
            "name": d["pt"],
            "en": d["en"],
            "regulated": d.get("regulated", False),
            "agents": roles,
            "skills": sorted(n for n, s in own.items() if s["dept"] == d["id"]),
            "profiles": sorted(d.get("profiles", {})),
        })

    lab_file = labs / "docs/lab/results.json"
    lab = {}
    if lab_file.exists():
        suites = json.loads(lab_file.read_text()).get("suites", {})
        lab = {name: v.get("result") for name, v in suites.items()}
    profiles = sum(len(d.get("profiles", {})) for d in depts["departments"])
    data = {
        "source": "https://github.com/elonext-tech/AI-LABS",
        "commit": commit,
        "date": date,
        "counts": {
            "own_skills": len(own),
            "third_party_skills": third_party,
            "agents": counts["agents"],
            "departments": len(departments),
            "commands": counts["commands"],
            "plugins": counts["plugins"],
            "workflows": counts["workflows"],
            "catalog_items": len(catalog),
            "python_tests": tests,
            "temporary_profiles": profiles,
            "audit_findings": findings,
            "audit_findings_fixed": fixed,
        },
        "catalog_status": dict(status),
        "quality7": quality,
        "testing_lab": lab,
        "departments": departments,
    }
    unassigned = [n for n, s in own.items() if not s["dept"]]
    if unassigned:
        sys.exit(f"skills without department: {unassigned[:5]}")
    (ROOT / "src/data/labs.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    out = ROOT / "public/data"
    out.mkdir(parents=True, exist_ok=True)
    (out / "skills.json").write_text(json.dumps(
        {"commit": commit, "skills": sorted(own.values(), key=lambda s: s["name"])},
        ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"AI-LABS {commit}: {len(own)} skills, {counts['agents']} agents, {len(departments)} departments")


if __name__ == "__main__":
    main()
