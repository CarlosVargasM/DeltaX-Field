package com.deltax.peopleops;
import android.content.Context;
import android.graphics.*;
import org.json.*;
import java.io.*;
import java.util.*;

/** Offline vectors extracted from actual OSM ways and nodes. */
final class BioMuseoMap {
    static final double WEST=-79.550,SOUTH=8.926,EAST=-79.539,NORTH=8.938,LON=-79.545,LAT=8.932;
    static boolean contains(double lat,double lon){return lat>=SOUTH&&lat<=NORTH&&lon>=WEST&&lon<=EAST;}
    private record Feature(String type,String name,double[][] coords){}
    private final ArrayList<Feature> features=new ArrayList<>();
    private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
    BioMuseoMap(Context ctx){
        try(InputStream in=ctx.getAssets().open("biomuseo-osm.json")){
            ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){out.write(buf,0,n);if(out.size()>12000000)throw new IOException("oversized map");}
            JSONArray arr=new JSONObject(out.toString("UTF-8")).getJSONArray("features");
            for(int i=0;i<arr.length();i++){JSONObject f=arr.getJSONObject(i);JSONArray a=f.getJSONArray("coords");double[][] q=new double[a.length()][2];for(int j=0;j<a.length();j++){JSONArray xy=a.getJSONArray(j);q[j][0]=xy.getDouble(0);q[j][1]=xy.getDouble(1);}features.add(new Feature(f.getString("type"),f.optString("name"),q));}
        }catch(Exception ex){features.clear();}
    }
    private int fill(String t){return switch(t){case "building"->0xFF5B5A50;case "green"->0xFF30583D;case "water"->0xFF254B63;default->0xFF364B39;};}
    private boolean polygon(String t){return t.equals("building")||t.equals("green")||t.equals("water")||t.equals("area");}
    private void color(int color,Paint.Style style){p.setColor(color);p.setStyle(style);}
    boolean draw(Canvas c,FieldMap m,double mpp){
        if(features.isEmpty())return false;
        float l=m.x(WEST),r=m.x(EAST),top=m.y(NORTH),bottom=m.y(SOUTH);
        int save=c.save();c.clipRect(l,top,r,bottom);
        color(0xFF20392D,Paint.Style.FILL);c.drawRect(l,top,r,bottom,p);
        for(int layer=0;layer<3;layer++)for(Feature f:features){
            String t=f.type();boolean area=polygon(t),point=t.equals("point");
            if(layer==0&&!area||layer==1&&(area||point)||layer==2&&!point)continue;
            double[][] q=f.coords();if(q.length==0)continue;
            Path path=new Path();float x=m.x(q[0][0]),y=m.y(q[0][1]);path.moveTo(x,y);
            for(int j=1;j<q.length;j++)path.lineTo(m.x(q[j][0]),m.y(q[j][1]));
            if(area){path.close();color(fill(t),Paint.Style.FILL);c.drawPath(path,p);color(0xFF779481,Paint.Style.STROKE);p.setStrokeWidth(1);c.drawPath(path,p);}
            else if(point){if(mpp<=3){color(0xFFE5CA7B,Paint.Style.FILL);c.drawCircle(x,y,4,p);}}
            else{color(t.equals("coast")?0xFF73A5BC:t.equals("path")?0xFFADBD91:0xFFB6B6A0,Paint.Style.STROKE);p.setStrokeWidth(t.equals("road")?Math.max(2,(float)(5/mpp)):2);p.setStrokeCap(Paint.Cap.ROUND);c.drawPath(path,p);}
        }
        ArrayList<RectF> labels=new ArrayList<>();p.setTextSize(22);
        for(Feature f:features){if(f.name().isEmpty()||f.coords().length==0||mpp>4&&!f.name().toLowerCase(Locale.ROOT).contains("biomuseo"))continue;double[][] q=f.coords();int i=q.length/2;float x=m.x(q[i][0])+6,y=m.y(q[i][1])-7;RectF rect=new RectF(x-2,y-24,x+p.measureText(f.name())+2,y+4);if(rect.left<0||rect.top<0||rect.right>m.getWidth()||rect.bottom>m.getHeight())continue;boolean clash=false;for(RectF other:labels)if(RectF.intersects(rect,other)){clash=true;break;}if(clash)continue;labels.add(rect);color(0xFF14271C,Paint.Style.FILL);c.drawRoundRect(rect,3,3,p);color(0xFFF3ECD4,Paint.Style.FILL);c.drawText(f.name(),x,y,p);}
        c.restoreToCount(save);return true;
    }
}
