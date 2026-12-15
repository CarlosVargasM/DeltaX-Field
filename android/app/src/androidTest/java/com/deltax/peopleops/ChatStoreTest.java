package com.deltax.peopleops;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import static org.junit.Assert.*;
import java.util.Arrays;
@RunWith(AndroidJUnit4.class)
public final class ChatStoreTest {
    @Test public void testQueueAndDeduplication(){
        android.content.Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
        context.deleteDatabase("peopleops-chat-v1.sqlite");ChatStore s=new ChatStore(context);
        try{
            s.enqueue(Arrays.asList("AA","BB"),"Hola");assertEquals(2,s.pendingCount());
            ChatStore.Row a=s.pending("AA").get(0);s.delivered("AA",a.id());assertEquals(1,s.pendingCount());assertTrue(s.history("AA").get(0).delivered());
            Wire.Frame f=new Wire.Frame(Wire.MESSAGE,Wire.newId(),"Recibido");s.receive("AA",f);s.receive("AA",f);assertEquals(2,s.history("AA").size());
            try{s.receive("AA",new Wire.Frame(Wire.MESSAGE,f.id(),"Otro"));fail("conflict accepted");}catch(IllegalStateException expected){}
            MapMarker pin=new MapMarker(-79.5,8.9,"M1");s.savePin(pin);s.enqueueMarker(Arrays.asList("AA"),pin);Wire.Frame mf=new Wire.Frame(Wire.MARKER,Wire.newId(),pin.encode());s.receive("AA",mf);s.receive("AA",mf);assertEquals(1,s.receivedPins().size());
            s.close();s=new ChatStore(context);assertEquals(2,s.pendingCount());assertEquals(4,s.history("AA").size());assertEquals(pin,s.localPins().get(0));assertEquals(pin,s.receivedPins().get(0));s.clearPins();assertTrue(s.localPins().isEmpty());
        }finally{s.close();context.deleteDatabase("peopleops-chat-v1.sqlite");}
    }
}
