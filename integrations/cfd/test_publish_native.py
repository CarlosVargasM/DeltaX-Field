import copy, unittest
from publish_native import validate,METRICS
class Gate(unittest.TestCase):
    def setUp(self):
        self.site="PA-BIOMUSEO-01"
        self.meta={"territory":self.site,"dx_m":10,"dz_m":3.75,"source_sha256":{"fixture":"hash"}}
        self.relief={"territory":self.site,"vertical_scale":1,"dem_vertices":160,"triangles":235,"source_hashes":{"fixture":"hash"}}
        self.report={"horizontal_m":10,"status":"converged_screening","relative_rms_threshold":.05,"selected_dz_m":3.75,"trials":[{"dz_m":7.5,"numerical":{"numerical_acceptance":True}},{"dz_m":3.75,"numerical":{"numerical_acceptance":True},"comparison_with_previous":{k:{"relative":.01} for k in METRICS}}]}
    def check(self): validate(self.site,self.meta,self.report,self.relief)
    def test_accept_fixture(self): self.check()
    def test_old_mesh(self):
        self.meta["dx_m"]=60
        with self.assertRaises(ValueError): self.check()
    def test_real_biomuseo_rejection(self):
        self.report["status"]="not_converged";self.report["selected_dz_m"]=None
        self.report["trials"][-1]["comparison_with_previous"]["water_velocity"]["relative"]=.6235603556542059
        with self.assertRaises(ValueError): self.check()
    def test_reject_falsely_accepted_report(self):
        self.report["trials"][-1]["comparison_with_previous"]["wind_10m"]["relative"]=.09915628739469587
        with self.assertRaises(ValueError): self.check()
    def test_no_threshold_relaxation(self):
        self.report["relative_rms_threshold"]=.1
        with self.assertRaises(ValueError): self.check()
    def test_no_vertical_exaggeration(self):
        self.relief["vertical_scale"]=2
        with self.assertRaises(ValueError): self.check()
    def test_wrong_site(self):
        self.meta["territory"]="PA-ANCON-01"
        with self.assertRaises(ValueError): self.check()
    def test_missing_comparison(self):
        del self.report["trials"][-1]["comparison_with_previous"]["rain_column"]
        with self.assertRaises(ValueError): self.check()
if __name__=="__main__": unittest.main()
