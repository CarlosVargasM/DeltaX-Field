import unittest
import numpy as np
from export_colmap import build, quaternion

class ColmapTest(unittest.TestCase):
    def setUp(self):
        self.K=np.array([[800.,0,320],[0,800,240],[0,0,1]])
        X=np.random.default_rng(12).uniform([-.5,-.5,4],[.5,.5,6],(20,3))
        ts=[[0,0,0],[-.5,0,0],[-.8,0,0]]
        views=[dict(R=np.eye(3).tolist(),t=t) for t in ts]
        tracks=[]
        for x in X:
            obs=[]
            for i,t in enumerate(ts):
                q=self.K@(x+t);obs.append(dict(view=i,uv=(q[:2]/q[2]).tolist()))
            tracks.append(dict(xyz=x.tolist(),observations=obs))
        self.report=dict(schema="deltax-multiview-v1",width=640,height=480,K=self.K.tolist(),views=views,tracks=tracks,points=len(tracks))
        self.images=[np.full((480,640,3),[12,34,56],dtype=np.uint8) for _ in views]
    def test_tracks(self):
        f=build(self.report,self.images)
        self.assertIn("1 PINHOLE 640 480",f["cameras.txt"])
        images=f["images.txt"].splitlines(); points=f["points3D.txt"].splitlines()
        self.assertEqual(len(images),6); self.assertEqual(len(points),20)
        for i,line in enumerate(points):
            fields=line.split();self.assertEqual(fields[4:7],["12","34","56"])
            for j in range(3):
                view,idx=map(int,fields[8+j*2:10+j*2])
                self.assertEqual(int(images[2*(view-1)+1].split()[3*idx+2]),i+1)
    def test_bad_observation(self):
        self.report["tracks"][0]["observations"][1]["uv"]=[0,0]
        with self.assertRaises(ValueError): build(self.report,self.images)
    def test_rotation(self):
        q=quaternion([[0,-1,0],[1,0,0],[0,0,1]])
        np.testing.assert_allclose(q,[2**-.5,0,0,2**-.5],atol=1e-7)
        with self.assertRaises(ValueError): quaternion(np.diag([1,1,-1]))
if __name__=="__main__": unittest.main()
