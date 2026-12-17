"""Build the BioMuseo offline vector extract from original OSM XML."""
import json, pathlib, urllib.request, urllib.parse, time, xml.etree.ElementTree as ET
from collections import Counter
from datetime import datetime, timezone
W,S,E,N=-79.550,8.926,-79.539,8.938
bbox=f"{W},{S},{E},{N}"
agent="DeltaX-PeopleOps/0.8 (https://github.com/CarlosVargasM/DeltaX-PeopleOps)"
query=f"[out:xml][timeout:60];(node({S},{W},{N},{E});way({S},{W},{N},{E}););out body;>;out skel qt;"
urls=[f"https://api.openstreetmap.org/api/0.6/map?bbox={bbox}",
      "https://overpass-api.de/api/interpreter?"+urllib.parse.urlencode({"data":query}),
      "https://overpass.kumi.systems/api/interpreter?"+urllib.parse.urlencode({"data":query})]
def extract(root):
    nodes={n.attrib["id"]:[float(n.attrib["lon"]),float(n.attrib["lat"])] for n in root.findall("node") if "lat" in n.attrib}
    features=[]
    def tags(x):return {t.attrib["k"]:t.attrib["v"] for t in x.findall("tag")}
    def feature(kind,t,coords,osm):
        features.append({"type":kind,"name":t.get("name",""),"coords":coords,"osm_id":osm})
    for w in root.findall("way"):
        t=tags(w);ids=[n.attrib["ref"] for n in w.findall("nd")]
        if len(ids)<2 or any(i not in nodes for i in ids):continue
        coords=[nodes[i] for i in ids];closed=ids[0]==ids[-1] and len(ids)>3
        h=t.get("highway","")
        if h:kind="path" if h in ("footway","path","steps","cycleway","pedestrian","track") else "road"
        elif t.get("natural")=="coastline":kind="coast"
        elif closed and "building" in t:kind="building"
        elif closed and (t.get("natural") in ("water","wetland") or t.get("waterway")=="riverbank"):kind="water"
        elif closed and (t.get("leisure") in ("park","garden","nature_reserve","pitch") or t.get("natural") in ("wood","scrub","grassland") or t.get("landuse") in ("forest","grass","meadow","recreation_ground","village_green")):kind="green"
        elif closed and ("amenity" in t or "tourism" in t or "landuse" in t):kind="area"
        else:continue
        feature(kind,t,coords,"way/"+w.attrib["id"])
    for n in root.findall("node"):
        t=tags(n);xy=nodes.get(n.attrib["id"])
        if xy and W<=xy[0]<=E and S<=xy[1]<=N and (t.get("name") or any(k in t for k in ("tourism","amenity","historic","leisure"))):feature("point",t,[xy],"node/"+n.attrib["id"])
    counts=Counter(f["type"] for f in features)
    if not (counts["road"]+counts["path"]>0 and counts["building"]>0):raise ValueError(f"incomplete OSM extract: {counts}")
    return features,counts
errors=[]
for url in urls:
    try:
        req=urllib.request.Request(url,headers={"User-Agent":agent,"Accept":"application/xml,text/xml"})
        with urllib.request.urlopen(req,timeout=90) as response: raw=response.read(12000001)
        if len(raw)>12000000:raise ValueError("extract too large")
        features,counts=extract(ET.fromstring(raw))
        break
    except Exception as exc:
        errors.append(str(exc));print("OSM source failed:",exc,flush=True);time.sleep(2)
else:raise SystemExit("No verified BioMuseo data: "+str(errors))
target=pathlib.Path(__file__).resolve().parents[1]/"app/src/main/assets/biomuseo-osm.json"
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps({"source":"OpenStreetMap contributors / ODbL","license":"https://www.openstreetmap.org/copyright","source_url":url,"retrieved_utc":datetime.now(timezone.utc).isoformat(),"bbox":[W,S,E,N],"counts":counts,"features":features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print("Verified offline BioMuseo:",dict(counts),target.stat().st_size,"bytes")
