package com.deltax.peopleops;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.*;
import java.util.*;

final class ChatStore extends SQLiteOpenHelper{
    record Row(String peer,String id,String body,boolean outbound,boolean delivered,long time){}
    ChatStore(Context c){super(c,"peopleops-chat-v1.sqlite",null,1);}
    public void onCreate(SQLiteDatabase d){
        d.execSQL("CREATE TABLE messages(peer TEXT NOT NULL,id TEXT NOT NULL,body TEXT NOT NULL,outbound INTEGER NOT NULL,delivered INTEGER NOT NULL,ts INTEGER NOT NULL,PRIMARY KEY(peer,id,outbound))");
        d.execSQL("CREATE INDEX pending ON messages(peer,outbound,delivered,ts)");
    }
    public void onUpgrade(SQLiteDatabase d,int a,int b){throw new IllegalStateException("Unknown schema");}
    private static long count(SQLiteDatabase d){try(Cursor c=d.rawQuery("SELECT count(*) FROM messages",null)){c.moveToFirst();return c.getLong(0);}}
    private void insert(SQLiteDatabase d,String peer,String id,String body,boolean outgoing){
        ContentValues v=new ContentValues();v.put("peer",peer);v.put("id",id);v.put("body",body);v.put("outbound",outgoing?1:0);v.put("delivered",outgoing?0:1);v.put("ts",System.currentTimeMillis());d.insertOrThrow("messages",null,v);
    }
    synchronized void enqueue(Collection<String> peers,String body){
        if(!Wire.validText(body)||peers.isEmpty()||peers.size()>8)throw new IllegalArgumentException("message or recipients");
        SQLiteDatabase d=getWritableDatabase();d.beginTransaction();try{
            if(count(d)+peers.size()>10000)throw new IllegalStateException("capacity");
            String id=Wire.newId();for(String peer:new LinkedHashSet<>(peers))insert(d,peer,id,body,true);d.setTransactionSuccessful();
        }finally{d.endTransaction();}
    }
    synchronized void receive(String peer,Wire.Frame f){
        if(f.type()!=Wire.MESSAGE||!Wire.validText(f.text()))throw new IllegalArgumentException("frame");
        SQLiteDatabase d=getWritableDatabase();d.beginTransaction();try{
            boolean exists=false;
            try(Cursor c=d.rawQuery("SELECT body FROM messages WHERE peer=? AND id=? AND outbound=0",new String[]{peer,f.id()})){
                if(c.moveToFirst()){exists=true;if(!f.text().equals(c.getString(0)))throw new IllegalStateException("id conflict");}
            }
            if(!exists){if(count(d)>=10000)throw new IllegalStateException("capacity");insert(d,peer,f.id(),f.text(),false);}
            d.setTransactionSuccessful();
        }finally{d.endTransaction();}
    }
    synchronized void delivered(String peer,String id){ContentValues v=new ContentValues();v.put("delivered",1);getWritableDatabase().update("messages",v,"peer=? AND id=? AND outbound=1",new String[]{peer,id});}
    private static List<Row> rows(Cursor c){List<Row> r=new ArrayList<>();while(c.moveToNext())r.add(new Row(c.getString(0),c.getString(1),c.getString(2),c.getInt(3)==1,c.getInt(4)==1,c.getLong(5)));return r;}
    synchronized List<Row> pending(String peer){try(Cursor c=getReadableDatabase().rawQuery("SELECT peer,id,body,outbound,delivered,ts FROM messages WHERE peer=? AND outbound=1 AND delivered=0 ORDER BY ts,id LIMIT 8",new String[]{peer})){return rows(c);}}
    synchronized List<Row> history(String peer){try(Cursor c=getReadableDatabase().rawQuery("SELECT peer,id,body,outbound,delivered,ts FROM messages "+(peer==null?"":"WHERE peer=? ")+"ORDER BY ts DESC,id DESC LIMIT 200",peer==null?null:new String[]{peer})){List<Row> r=rows(c);Collections.reverse(r);return r;}}
    synchronized int pendingCount(){try(Cursor c=getReadableDatabase().rawQuery("SELECT count(*) FROM messages WHERE outbound=1 AND delivered=0",null)){c.moveToFirst();return c.getInt(0);}}
}
