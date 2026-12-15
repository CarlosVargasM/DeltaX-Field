package com.deltax.peopleops;
import org.junit.Test;
import static org.junit.Assert.*;
import java.io.*;
public class WireTest {
    @Test public void unicodeRoundTrip()throws Exception{
        Wire.Frame a=new Wire.Frame(Wire.MESSAGE,Wire.newId(),"Hola 🌱\nEquipo");ByteArrayOutputStream b=new ByteArrayOutputStream();Wire.write(b,a);assertEquals(a,Wire.read(new ByteArrayInputStream(b.toByteArray())));
    }
    @Test public void pingAndAck()throws Exception{
        Wire.Frame f=new Wire.Frame(Wire.PING,Wire.newId(),"");Wire.verifyAck(f,new Wire.Frame(Wire.ACK,f.id(),""));
        assertThrows(IOException.class,()->Wire.verifyAck(f,new Wire.Frame(Wire.ACK,Wire.newId(),"")));
    }
    @Test public void markerRoundTrip()throws Exception{MapMarker p=new MapMarker(-79.5,8.9,"M1");Wire.Frame f=new Wire.Frame(Wire.MARKER,Wire.newId(),p.encode());ByteArrayOutputStream out=new ByteArrayOutputStream();Wire.write(out,f);assertEquals(p,MapMarker.decode(Wire.read(new ByteArrayInputStream(out.toByteArray())).text()));assertThrows(IllegalArgumentException.class,()->MapMarker.decode("NaN,8.9000000,M1"));assertThrows(IOException.class,()->Wire.write(out,new Wire.Frame(Wire.MARKER,Wire.newId(),"181.0000000,8.9000000,M1")));}
    @Test public void rejectsInvalidFrames(){
        assertThrows(IOException.class,()->Wire.write(new ByteArrayOutputStream(),new Wire.Frame(Wire.MESSAGE,Wire.newId(),"a".repeat(1001))));
        assertThrows(IOException.class,()->Wire.write(new ByteArrayOutputStream(),new Wire.Frame(Wire.MESSAGE,"not uuid","hello")));
        assertThrows(IOException.class,()->Wire.write(new ByteArrayOutputStream(),new Wire.Frame(Wire.ACK,Wire.newId(),"text")));
        assertThrows(IOException.class,()->Wire.read(new ByteArrayInputStream(new byte[]{0,0,0,0})));
        assertThrows(IOException.class,()->Wire.read(new ByteArrayInputStream(new byte[]{1,2})));
        assertFalse(Wire.validText(" "));
    }
}
