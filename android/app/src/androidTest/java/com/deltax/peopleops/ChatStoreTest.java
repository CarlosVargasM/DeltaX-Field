package com.deltax.peopleops;
import android.test.AndroidTestCase;
import java.util.List;
public final class ChatStoreTest extends AndroidTestCase {
    public void testQueueAndDeduplication(){
        getContext().deleteDatabase("peopleops-chat-v1.sqlite");ChatStore s=new ChatStore(getContext());
        try{
            s.enqueue(List.of("AA","BB"),"Hola");assertEquals(2,s.pendingCount());
            ChatStore.Row a=s.pending("AA").get(0);s.delivered("AA",a.id());assertEquals(1,s.pendingCount());assertTrue(s.history("AA").get(0).delivered());
            Wire.Frame f=new Wire.Frame(Wire.MESSAGE,Wire.newId(),"Recibido");s.receive("AA",f);s.receive("AA",f);assertEquals(2,s.history("AA").size());
            try{s.receive("AA",new Wire.Frame(Wire.MESSAGE,f.id(),"Otro"));fail("conflict accepted");}catch(IllegalStateException expected){}
            s.close();s=new ChatStore(getContext());assertEquals(1,s.pendingCount());assertEquals(2,s.history("AA").size());
        }finally{s.close();getContext().deleteDatabase("peopleops-chat-v1.sqlite");}
    }
}
