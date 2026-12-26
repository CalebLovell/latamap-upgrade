"""Rate leaders no dataset or party page covers from a report or biography that describes how they governed.
Usage: python -I biographies.py <seed.json from dump.ts, after wikipedia_leaders.py> <repo root>
Rule: conservative or right-wing -> RIGHT; moderate, or a mix of both sides -> CENTRIST; progressive or left-wing -> LEFT. Pages read December 2026.
"""
import csv, glob, json, re, sys
seedp, repo = sys.argv[1:3]
seed = {l["id"]: l for l in json.load(open(seedp, encoding="utf-8"))}
# leader id: rating, source key in src/data/types.ts, page, what it says, what other sources say
LEADERS = {
    22084: ("RIGHT", "bti", "https://bti-project.org/en/reports/country-report/PER",
            "\"Dina Boluarte's shift toward conservative positions\"; her administration \"has shifted toward a pro-market stance\"",
            "Elected on a left-wing ticket. She called herself a moderate leftist in 2022, and at least one outlet still called her progressive in 2025"),
    11090: ("CENTRIST", "cidob", "https://www.cidob.org/biografias_lideres_politicos/america_del_sur/ecuador/alfredo_palacio_gonzalez",
            "\"Desideologizado y a todas luces moderado\": kept dollarization, but put paying the \"social debt\" first",
            "Wikipedia associates him with \"liberal and progressive ideologies\""),
}
assert all(seed[i]["leaning"] == 10 for i in LEADERS)
pat = re.compile(r"(\bid:\s*(\d+),(?:(?!\bid:).)*?\n\t+leaning: leanings\.)\w+(,\n\t+leaningSource: )`\w+`(,\n\t+leaningSourceUrl:)\s*(?:null|source|`[^`]*`)(,\n)", re.S)
done = set()
def rep(m):
    if (i := int(m.group(2))) not in LEADERS: return m.group(0)
    done.add(i)
    rating, key, url = LEADERS[i][:3]
    return f"{m.group(1)}{rating}{m.group(3)}`{key}`{m.group(4)} `{url}`{m.group(5)}"
for f in glob.glob(f"{repo}/prisma/seed/*.ts"):
    txt = open(f, encoding="utf-8").read()
    if (res := pat.sub(rep, txt)) != txt: open(f, "w", encoding="utf-8", newline="").write(res)
with open(f"{repo}/research/biographies.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n")
    w.writerow(["country", "id", "name", "party_in_seed", "took_office", "left_office", "new", "what_it_says", "other_sources", "source_url"])
    for i, p in sorted(LEADERS.items()): l = seed[i]; w.writerow([l["country"], i, l["name"], l["party"], l["took"][:10], (l["left"] or "")[:10], p[0], p[3], p[4], p[2]])
print(len(done), "rated; not written:", set(LEADERS) - done)
