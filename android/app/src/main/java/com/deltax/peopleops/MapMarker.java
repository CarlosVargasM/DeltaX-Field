package com.deltax.peopleops;
import java.util.Locale;
/** Public-site marker selected explicitly by user; never a live GPS broadcast. */
public record MapMarker(double lon,double lat,String label) {
    public MapMarker {
        if(!Double.isFinite(lon)||!Double.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>85||label==null||!label.matches("[\\p{L}\\p{N} ._\\-]{1,40}"))throw new IllegalArgumentException("marker");
    }
    public String encode(){return String.format(Locale.US,"%.7f,%.7f,%s",lon,lat,label);}
    public static MapMarker decode(String body){
        if(body==null||body.length()>100)throw new IllegalArgumentException("marker");
        String[] p=body.split(",",-1);
        if(p.length!=3||!p[0].matches("-?\\d{1,3}\\.\\d{7}")||!p[1].matches("-?\\d{1,2}\\.\\d{7}"))throw new IllegalArgumentException("marker");
        return new MapMarker(Double.parseDouble(p[0]),Double.parseDouble(p[1]),p[2]);
    }
}
