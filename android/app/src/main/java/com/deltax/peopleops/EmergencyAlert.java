package com.deltax.peopleops;
import java.util.Locale;
/** An explicit emergency alert. A missing position is represented, never invented. */
record EmergencyAlert(long time,Double lat,Double lon,Double accuracy) {
    EmergencyAlert {
        if(time<=0)throw new IllegalArgumentException("time");
        if(lat==null||lon==null||accuracy==null){if(lat!=null||lon!=null||accuracy!=null)throw new IllegalArgumentException("partial position");}
        else if(!Double.isFinite(lat)||!Double.isFinite(lon)||!Double.isFinite(accuracy)||Math.abs(lat)>90||Math.abs(lon)>180||accuracy<0)throw new IllegalArgumentException("position");
    }
    String encode(){return lat==null?time+";NONE":String.format(Locale.US,"%d;%.7f;%.7f;%.1f",time,lat,lon,accuracy);}
    static EmergencyAlert decode(String s){
        if(s==null||s.length()>100)throw new IllegalArgumentException("alert");
        String[] p=s.split(";",-1);
        try{
            if(p.length==2&&p[1].equals("NONE"))return new EmergencyAlert(Long.parseLong(p[0]),null,null,null);
            if(p.length==4)return new EmergencyAlert(Long.parseLong(p[0]),Double.parseDouble(p[1]),Double.parseDouble(p[2]),Double.parseDouble(p[3]));
        }catch(RuntimeException e){throw new IllegalArgumentException("alert",e);}
        throw new IllegalArgumentException("alert");
    }
    MapMarker marker(){return lat!=null&&Math.abs(lat)<=85?new MapMarker(lon,lat,"SOS"):null;}
}
