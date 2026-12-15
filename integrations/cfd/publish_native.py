"""Promote original native CFD viewers only after all three sites pass numerical gates.

No resampling, chart substitution, simulation execution or Earth Engine downloads.
"""
import argparse, hashlib, json, math, shutil
from pathlib import Path

SITES=("PA-BIOMUSEO-01","PA-PNM-01","PA-ANCON-01")
METRICS={"wind_10m","wind_30m","wind_60m","water_depth","water_velocity","precipitation","rain_column"}
def read(path):
    return json.loads(path.read_text())
def require(ok,message):
    if not ok: raise ValueError(message)
def validate(territory,meta,report,relief):
    require(meta.get("territory")==territory,"territory mismatch")
    require(meta.get("dx_m")==10 and report.get("horizontal_m")==10,"horizontal mesh must be 10 m")
    require(report.get("status")=="converged_screening","vertical convergence not established")
    require(report.get("relative_rms_threshold")==0.05,"unapproved convergence threshold")
    trials=report.get("trials",[])
    require(len(trials)>=2 and all(t.get("numerical",{}).get("numerical_acceptance") is True for t in trials),"numerical acceptance missing")
    dz=report.get("selected_dz_m")
    require(isinstance(dz,(int,float)) and not isinstance(dz,bool) and math.isfinite(dz) and dz>0 and dz==meta.get("dz_m")==trials[-1].get("dz_m"),"vertical spacing mismatch")
    require(all(a["dz_m"]>b["dz_m"]>0 for a,b in zip(trials,trials[1:])),"vertical refinement order")
    comp=trials[-1].get("comparison_with_previous",{})
    require(set(comp)==METRICS and all(isinstance(v.get("relative"),(int,float)) and math.isfinite(v["relative"]) and 0<=v["relative"]<=.05 for v in comp.values()),"convergence metrics rejected")
    require(relief.get("territory")==territory and relief.get("vertical_scale")==1 and relief.get("dem_vertices",0)>0 and relief.get("triangles",0)>0,"native relief missing")
    require(bool(meta.get("source_sha256")) and bool(relief.get("source_hashes")),"source provenance missing")
def prepare(root,dest,run_id):
    rows=[]
    for site in SITES:
        folder=root/site
        meta=read(folder/"source_provenance.json")
        report=read(folder/"vertical_convergence.json")
        relief=read(folder/(site+"-CFD.relief.json"))
        validate(site,meta,report,relief)
        viewer=folder/(site+"-CFD.html")
        original=viewer.read_bytes()
        require(len(original)>10000 and b'function terrain(' in original and b'id="data"' in original and b'requestAnimationFrame' in original,"original native dynamic viewer missing")
        rows.append((site,folder,meta,report,relief,original))
    # Nothing written before validating every territory.
    dest.mkdir(parents=True,exist_ok=True)
    entries=[]
    for site,folder,meta,report,relief,original in rows:
        target=dest/(site+".html")
        target.write_bytes(original)
        for suffix,value in [("source",meta),("convergence",report),("relief",relief)]:
            (dest/(site+"."+suffix+".json")).write_text(json.dumps(value,ensure_ascii=False,allow_nan=False))
        entries.append({"id":site,"name":meta["name"],"viewer":target.name,"sha256":hashlib.sha256(original).hexdigest(),"bytes":len(original),"dx_m":10,"dz_m":meta["dz_m"],"weather":meta["selected_hour"],"weather_is_local":meta["weather_is_local"],"relief":relief,"physical_validation":False})
    manifest={"schema":"deltax-panama-native-cfd-v1","source_repository":"CarlosVargasM/DeltaX-EarthEngine","source_run":int(run_id),"sites":entries}
    (dest/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,allow_nan=False))
    print("ORIGINAL_NATIVE_VIEWERS_VERIFIED",run_id,len(entries))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("root",type=Path);p.add_argument("dest",type=Path);p.add_argument("run_id",type=int);a=p.parse_args();prepare(a.root,a.dest,a.run_id)
