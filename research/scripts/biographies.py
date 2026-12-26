"""Rate leaders no dataset or party page covers from a report or biography that describes how they governed.
Usage: python -I biographies.py <seed.json from dump.ts, after wikipedia_leaders.py> <repo root>
Rule: conservative or right-wing -> RIGHT; moderate, or a mix of both sides -> CENTRIST; progressive, left-wing or radical -> LEFT. In the 1800s, a liberal who fought the Conservatives or the Church -> LEFT. Pages read December 2026.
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
# The same for several entries of one person: rating, source key, page, what it says (paraphrased unless in quotes), caution, leader ids
HISTORICAL = [
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Second_Reign",
     "Stayed neutral between Liberals and Conservatives, and balanced the two", "", [4002]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Juan_Manuel_de_Rosas",
     "“Conservative, an advocate of hierarchy and authority”", "", [1030, 1031, 1035]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Gaspar_Rodr%C3%ADguez_de_Francia",
     "“Radical views”. Limited the Church and landed elites, and nationalized half the land", "", [21003, 21005]),
    ("LEFT", "encyclopedia", "https://encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/morazan-francisco-1792-1842",
     "Liberal leader who fought the Conservatives and exiled the archbishop", "", [13008, 13010, 13012, 12008, 12010, 12012, 16008, 16010, 16012, 19008, 19010, 19012, 8008, 8010, 8012, 8014]),
    ("LEFT", "encyclopedia", "https://encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/barrios-justo-rufino-1835-1885",
     "Led the Liberal reform, with “strongly anticlerical” laws", "", [13025]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Francisco_Due%C3%B1as",
     "Called a conservative president", "", [12044, 12046, 12048, 12051, 12053, 12065, 12066]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Gerardo_Barrios",
     "Liberal who reduced the Church’s influence. Conservatives joined the invasion that removed him", "", [12057, 12061, 12062, 12064]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Francisco_Men%C3%A9ndez",
     "“An idealist liberal” who rebelled against a conservative president", "", [12073]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Liberalism_in_Honduras",
     "A main promoter of the liberal reform, which curbed the Church’s powers", "", [16044]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Juan_Lindo",
     "“A conservative Central American politician”", "", [12018, 12019, 12021, 16027]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Castro_Madriz",
     "“Ideologically a liberal”, critical of the Church’s influence", "", [8020, 8026]),
    ("LEFT", "newWorld", "https://www.newworldencyclopedia.org/entry/Francisco_de_Paula_Santander",
     "Wanted “a secular, liberal state”, against Bolívar", "", [20008, 7008]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Conservatism_in_Colombia",
     "Founded Colombia’s first formal conservative party", "", [20009, 7009]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Conservatism_in_Colombia",
     "Listed among the conservative presidents", "", [20010, 7010]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Hilario_L%C3%B3pez",
     "Liberal who abolished slavery and separated church and state", "", [20012, 7012]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Mariano_Ospina_Rodr%C3%ADguez",
     "Founder of the Conservative Party", "", [20016, 7016]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Tom%C3%A1s_Cipriano_de_Mosquera",
     "“Led liberal forces in a civil war against conservative factions”", "", [20018, 20019, 20021, 7018, 7019, 7021]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Ram%C3%B3n_Castilla",
     "His government “was moderate and progressive”. He later broke with the liberals", "", [22017, 22019]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Bartolom%C3%A9_Mitre",
     "“A moderate and flexible liberal”", "", [1042]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Bernardo_O%27Higgins",
     "“Radical and liberal reforms”. Removed by a conservative coup", "", [6020]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Joaqu%C3%ADn_Prieto",
     "Respected in “conservative-centralist circles”, against a liberal opponent", "", [6036]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Abraham_Lincoln",
     "A “moderate Republican”, opposed by the Radicals", "", [26015]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/James_Buchanan",
     "“A conservative politician”", "", [26014]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Buenaventura_B%C3%A1ez",
     "“A conservative with strong shades of liberalism”", "", [10012, 10015]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Revolutionary_Government_Junta_of_El_Salvador",
     "A “reformist” junta opposed by both the left and wealthy landowners", "", [12104]),
    ("RIGHT", "newWorld", "https://www.newworldencyclopedia.org/entry/Francisco_de_Paula_Santander",
     "Wanted a strong central state allied with the Church. But he also led a revolution", "Judgment call", [20003, 7003, 27004, 11001, 22005, 3003]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Tom%C3%A1s_Cipriano_de_Mosquera",
     "Elected by the future Conservatives, but moved toward the liberals", "Judgment call", [20011, 7011]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Manuel_Jos%C3%A9_Arce",
     "Elected as a Liberal, then relied on the clergy and Conservatives", "Judgment call", [13006, 12006, 16006, 19006, 8006]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Fulgencio_Batista",
     "Backed by the Communists, with “major social reforms” and pro-union policies. His later rule isn’t affected", "Judgment call", [9019]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Manuel_Isidoro_Belzu",
     "Populist for the poor, seen as a utopian socialist. The page also mentions conservatism", "Judgment call", [3017]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Pedro_I_of_Brazil",
     "A supporter of liberalism and a constitution, but with autocratic tendencies", "Judgment call", [4001]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Presidency_of_George_Washington",
     "Never formally affiliated with a political party", "Judgment call: identified with Hamilton, the Federalist leader", [26000]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Guadalupe_Victoria",
     "“Conciliatory”, with a cabinet from different factions", "Judgment call", [18005]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Miguel_Garc%C3%ADa_Granados",
     "“A moderate liberal”, but marked “citation needed”", "Judgment call", [13024]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Urvina",
     "Abolished slavery. Its listed party, the Radical Liberals, came later", "Judgment call", [11009]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Fabre_Geffrard",
     "“Conservative liberal” who preferred gradual reform and restored ties with the Church", "Judgment call", [15015]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Louis_Borno",
     "Called a “tropical fascist”", "Judgment call", [15039]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Manuel_Urrutia_Lle%C3%B3",
     "“Liberal” and anti-Communist, under Castro’s new government", "Judgment call", [9027]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Agust%C3%ADn_de_Iturbide",
     "Often described as a reactionary rather than a revolutionary. Backed a monarchy with Catholicism as the official religion", "", [18003, 13002, 12002, 16002, 19002, 8002]),
    ("CENTRIST", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Reina_Barrios",
     "A moderate of Guatemala’s Liberal Party", "", [13028]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Doroteo_Vasconcelos",
     "Liberal who campaigned against Guatemala’s conservative government", "", [12041, 12043]),
    ("RIGHT", "wikipedia", "https://en.wikipedia.org/wiki/Rafael_Campo",
     "Nominated by the conservatives. Survived coups led by the liberal Gerardo Barrios", "", [12052, 12054]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Trinidad_Caba%C3%B1as",
     "A liberal whose beliefs the conservatives in power did not accept. Honduran conservatives helped remove him", "", [16029]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Manuel_Murillo_Toro",
     "Liberal who opposed Conservative governments. Credited with abolishing slavery and protecting freedom of religion and the press", "", [20020, 7020]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Obando",
     "Led the Liberal forces against the Conservatives in the civil war of 1851", "", [20013, 7013]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Ram%C3%B3n_Freire",
     "One of the principal leaders of the liberal Pipiolo movement", "", [6022, 6025, 6030]),
    ("LEFT", "wikipedia", "https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Linares",
     "Applied liberal and secular ideas, and confronted the power of the clergy and the military", "", [3019]),
]
for *entry, ids in HISTORICAL: LEADERS.update({i: tuple(entry) for i in ids})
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
