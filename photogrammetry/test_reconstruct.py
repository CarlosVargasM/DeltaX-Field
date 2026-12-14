"""Run explicitly: python -m unittest discover -s photogrammetry -p 'test_*.py'."""
import unittest
import numpy as np
from reconstruct import reconstruct

class GeometryTest(unittest.TestCase):
    def setUp(self):
        self.X=np.random.default_rng(42).uniform([-1,-.7,3],[1,.7,7],(100,3))
        self.K=np.array([[800,0,320],[0,800,240],[0,0,1.]])
        def project(x):
            q=x@self.K.T
            return q[:,:2]/q[:,2,None]
        self.a,self.b=project(self.X),project(self.X+[-.5,0,0])
    def test_calibrated_scene(self):
        X,uv,err=reconstruct(self.a,self.b,self.K,.5)
        self.assertEqual(len(X),100)
        self.assertLess(np.max(np.abs(X-self.X)),1e-4)
    def test_invalid_baselines(self):
        for baseline in [0,float('nan'),101]:
            with self.subTest(baseline=baseline):
                with self.assertRaises(ValueError):
                    reconstruct(self.a,self.b,self.K,baseline)
if __name__=='__main__': unittest.main()
