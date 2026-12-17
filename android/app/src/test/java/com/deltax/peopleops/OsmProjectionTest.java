package com.deltax.peopleops;
import org.junit.Test;
import static org.junit.Assert.*;
public final class OsmProjectionTest {
    @Test public void globalRoundTrip(){
        double[][] locations={{-33.45,-70.66},{8.98,-79.52},{-12.04,-77.03},{18.48,-69.93},{13.69,-89.19},{64.15,-21.94},{35.68,139.69}};
        for(double[] p:locations){
            assertEquals(p[0],OsmTiles.latitude(OsmTiles.worldY(p[0])),1e-8);
            assertEquals(p[1],OsmTiles.longitude(OsmTiles.worldX(p[1])),1e-8);
        }
    }
    @Test public void mercatorLimits(){
        assertEquals(.5,OsmTiles.worldY(0),1e-9);
        assertEquals(0,OsmTiles.worldY(90),1e-7);
        assertEquals(1,OsmTiles.worldY(-90),1e-7);
        assertEquals(.02,OsmTiles.wrap(.02-1),1e-9);
        assertEquals(-.02,OsmTiles.wrap(.98),1e-9);
    }
}
