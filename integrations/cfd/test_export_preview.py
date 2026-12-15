import hashlib,json,tempfile,unittest
from pathlib import Path
import numpy as np
from export_preview import export_run
class BridgeTest(unittest.TestCase):
    def test_export_and_hash(self):
        with tempfile.TemporaryDirectory() as td:
            root=Path(td); assets=[]
            for i in range(2):
                p=root/f"frame_{i:03d}.npz"
                np.savez_compressed(p,air_mask=np.ones((3,2,2),bool),wind_velocity_m_s=np.ones((3,3,2,2)),temperature_K=np.full((3,2,2),290.),bed_m=np.zeros((2,2)),water_depth_m=np.ones((2,2)),water_velocity_m_s=np.ones((2,2,2)),dx_m=1.,dz_m=1.,time_s=float(i))
                assets.append(dict(relative_path=p.name,sha256=hashlib.sha256(p.read_bytes()).hexdigest(),bytes=p.stat().st_size))
            m=dict(schema="deltax.cfd.run.v1",scenario_kind="controlled",scenario_id="test",run_id="test",source_revision="test",diagnostics={"numerical_acceptance":True},assets=assets)
            (root/"manifest.json").write_text(json.dumps(m))
            r=export_run(root,root/"out.json")
            self.assertEqual(len(r["frames"]),2);self.assertEqual(len(r["frames"][0]["air"]),12);self.assertEqual(len(r["frames"][0]["water"]),4)
            m["assets"][0]["sha256"]="0"*64;(root/"manifest.json").write_text(json.dumps(m))
            with self.assertRaises(ValueError):export_run(root,root/"bad.json")
