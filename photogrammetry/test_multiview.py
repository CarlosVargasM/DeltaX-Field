import unittest
import numpy as np
from multiview import multiview

class MultiViewTest(unittest.TestCase):
    def setUp(self):
        self.X=np.random.default_rng(42).uniform([-1,-.7,3],[1,.7,7],(100,3))
        self.K=np.array([[800.,0,320],[0,800,240],[0,0,1]])
        def project(t):
            q=(self.X+t)@self.K.T
            return q[:,:2]/q[:,2,None]
        self.tracks=np.array([project([0,0,0]),project([-.5,0,0]),project([-.8,.1,0]),project([-1,.15,0])])
    def test_four_views(self):
        pts,poses=multiview(self.tracks,self.K,.5)
        self.assertEqual(len(poses),4)
        self.assertEqual(len(pts),100)
        self.assertLess(max(np.linalg.norm(np.asarray(p["xyz"])-self.X[p["index"]]) for p in pts),.001)
    def test_missing_tracks(self):
        self.tracks[2,:10]=np.nan
        pts,poses=multiview(self.tracks,self.K,.5)
        self.assertEqual(len(pts),100)
    def test_low_overlap(self):
        self.tracks[3,:90]=np.nan
        with self.assertRaises(ValueError): multiview(self.tracks,self.K,.5)
    def test_invalid_track(self):
        self.tracks[2,0,0]=np.nan
        with self.assertRaises(ValueError): multiview(self.tracks,self.K,.5)
if __name__=="__main__": unittest.main()
