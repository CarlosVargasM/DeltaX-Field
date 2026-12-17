package com.deltax.peopleops;
import android.graphics.*;
import android.net.http.HttpResponseCache;
import android.util.LruCache;
import android.view.View;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

/** Visible OSM tiles only; no offline-area download or prefetch. */
final class OsmTiles {
    private final View view;
    private final ExecutorService executor=Executors.newFixedThreadPool(2);
    private final LruCache<String,Bitmap> cache=new LruCache<>(72);
    private final Set<String> pending=new HashSet<>();
    private final Map<String,Long> failed=new HashMap<>();
    private Set<String> visible=Collections.emptySet();
    private boolean active=false,dark=true,enabled=true;
    private final Paint paint=new Paint(Paint.FILTER_BITMAP_FLAG);
    private final ColorMatrixColorFilter night=new ColorMatrixColorFilter(new float[]{-.44f,-.25f,-.12f,0,223,-.20f,-.52f,-.13f,0,230,-.12f,-.28f,-.43f,0,239,0,0,0,1,0});
    OsmTiles(View v){view=v;try{if(HttpResponseCache.getInstalled()==null)HttpResponseCache.install(new File(v.getContext().getCacheDir(),"osm-http"),64L*1024*1024);}catch(IOException ignored){}}
    static double clampLat(double v){return Math.max(-85.05112878,Math.min(85.05112878,v));}
    static double worldX(double lon){return (lon+180)/360;}
    static double worldY(double lat){double r=Math.toRadians(clampLat(lat));return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2;}
    static double longitude(double x){return ((x%1+1)%1)*360-180;}
    static double latitude(double y){return Math.toDegrees(Math.atan(Math.sinh(Math.PI*(1-2*Math.max(0,Math.min(1,y))))));}
    static double size(double lat,double mpp){return 40075016.686*Math.cos(Math.toRadians(clampLat(lat)))/mpp;}
    static double wrap(double x){return x-Math.floor(x+0.5);}
    void active(boolean on){active=on;if(!on)visible=Collections.emptySet();view.invalidate();}
    boolean toggleTheme(){dark=!dark;view.invalidate();return dark;}
    boolean toggle(){enabled=!enabled;if(!enabled)visible=Collections.emptySet();view.invalidate();return enabled;}
    void close(){active(false);executor.shutdownNow();try{HttpResponseCache c=HttpResponseCache.getInstalled();if(c!=null)c.flush();}catch(Exception ignored){}}
    boolean draw(Canvas c,double lon,double lat,double mpp){
        if(!active||!enabled)return false;
        double size=size(lat,mpp);int z=Math.max(0,Math.min(19,(int)Math.round(Math.log(size/256)/Math.log(2))));
        int n=1<<z;double step=size/n,cx=worldX(lon)*n,cy=worldY(lat)*n;
        int x0=(int)Math.floor(cx-view.getWidth()/2.0/step),x1=(int)Math.floor(cx+view.getWidth()/2.0/step);
        int y0=Math.max(0,(int)Math.floor(cy-view.getHeight()/2.0/step)),y1=Math.min(n-1,(int)Math.floor(cy+view.getHeight()/2.0/step));
        paint.setColorFilter(dark?night:null);
        Set<String> next=new HashSet<>();ArrayList<String> missing=new ArrayList<>();boolean drawn=false;
        if((long)(x1-x0+1)*(y1-y0+1)>160)return false;
        for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
            String key=z+"/"+Math.floorMod(x,n)+"/"+y;next.add(key);
            Bitmap b=cache.get(key);
            if(b!=null){float left=(float)(view.getWidth()/2.0+(x-cx)*step),top=(float)(view.getHeight()/2.0+(y-cy)*step);c.drawBitmap(b,null,new RectF(left,top,left+(float)step+.5f,top+(float)step+.5f),paint);drawn=true;}
            else missing.add(key);
        }
        visible=next;
        long now=System.currentTimeMillis();
        for(String key:missing){if(pending.size()>=4)break;if(!pending.contains(key)&&now>=failed.getOrDefault(key,0L))fetch(key);}
        return drawn;
    }
    private void fetch(String key){
        pending.add(key);
        executor.execute(()->{
            Bitmap b=null;HttpURLConnection conn=null;
            try{
                conn=(HttpURLConnection)new URL("https://tile.openstreetmap.org/"+key+".png").openConnection();
                conn.setRequestProperty("User-Agent","DeltaX-PeopleOps-Android/0.4 (+https://github.com/CarlosVargasM/DeltaX-PeopleOps)");
                conn.setConnectTimeout(7000);conn.setReadTimeout(7000);conn.setUseCaches(true);
                if(conn.getResponseCode()==200){try(InputStream in=conn.getInputStream()){b=BitmapFactory.decodeStream(in);}}
            }catch(Exception ignored){}finally{if(conn!=null)conn.disconnect();}
            final Bitmap result=b;
            view.post(()->{pending.remove(key);if(result!=null){cache.put(key,result);failed.remove(key);}else{if(failed.size()>512)failed.clear();failed.put(key,System.currentTimeMillis()+60000);}if(active&&enabled&&visible.contains(key))view.invalidate();});
        });
    }
}
