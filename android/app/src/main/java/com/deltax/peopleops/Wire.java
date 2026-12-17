package com.deltax.peopleops;
import java.io.*;
import java.util.UUID;
/** Bounded, versioned framing. No location, relay, files or remote commands. */
public final class Wire {
    private static final int MAGIC=0x44585031;
    public static final int MESSAGE=1, ACK=2, PING=3, MARKER=4, SOS=5;
    public static final int MAX_TEXT=1000;
    public record Frame(int type,String id,String text) {}
    public static String newId(){return UUID.randomUUID().toString();}
    public static boolean validText(String s){
        return s!=null&&!s.trim().isEmpty()&&s.length()<=MAX_TEXT&&s.codePoints().noneMatch(c->Character.isISOControl(c)&&c!='\n'&&c!='\t');
    }
    private static void validate(Frame f)throws IOException{
        if(f==null||f.id()==null||f.id().length()!=36||f.text()==null)throw new IOException("frame");
        try{if(!UUID.fromString(f.id()).toString().equals(f.id()))throw new IllegalArgumentException();}catch(IllegalArgumentException e){throw new IOException("id",e);}
        if(f.type()==MESSAGE){if(!validText(f.text()))throw new IOException("text");}
        else if(f.type()==SOS){try{EmergencyAlert.decode(f.text());}catch(IllegalArgumentException e){throw new IOException("SOS",e);}}
        else if(f.type()==MARKER){try{MapMarker.decode(f.text());}catch(IllegalArgumentException e){throw new IOException("marker",e);}}
        else if((f.type()!=ACK&&f.type()!=PING)||!f.text().isEmpty())throw new IOException("type");
    }
    public static void write(OutputStream out,Frame f)throws IOException{
        validate(f);DataOutputStream d=new DataOutputStream(out);
        d.writeInt(MAGIC);d.writeByte(f.type());d.writeUTF(f.id());d.writeUTF(f.text());d.flush();
    }
    public static Frame read(InputStream in)throws IOException{
        DataInputStream d=new DataInputStream(in);if(d.readInt()!=MAGIC)throw new IOException("version");
        Frame f=new Frame(d.readUnsignedByte(),d.readUTF(),d.readUTF());validate(f);return f;
    }
    public static void verifyAck(Frame sent,Frame reply)throws IOException{
        if(reply.type()!=ACK||!sent.id().equals(reply.id()))throw new IOException("ack mismatch");
    }
}
