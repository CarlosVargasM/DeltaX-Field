package com.deltax.peopleops;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
import java.util.*;

/** Existing game in a local, isolated HTTPS WebView. */
final class TreasurePanel {
    static final int LOCATION=72;
    private static final String HOST="treasure.deltax.local",ORIGIN="https://"+HOST;
    private final MainActivity a;private final boolean es;
    private Dialog dialog;private WebView web;private GeolocationPermissions.Callback geo;
    TreasurePanel(MainActivity activity,boolean spanish){a=activity;es=spanish;}
    private String t(String s,String e){return es?s:e;}
    private void toast(String s){Toast.makeText(a,s,Toast.LENGTH_LONG).show();}
    private boolean granted(String p){return a.checkSelfPermission(p)==PackageManager.PERMISSION_GRANTED;}
    private static boolean local(Uri u){return u!=null&&"https".equals(u.getScheme())&&HOST.equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443);}
    void open(){
        if(dialog!=null)return;
        dialog=new Dialog(a,android.R.style.Theme_Material_NoActionBar);
        LinearLayout root=new LinearLayout(a);root.setOrientation(LinearLayout.VERTICAL);
        Button back=new Button(a);back.setAllCaps(false);back.setText(t("Volver al mapa","Back to map"));back.setOnClickListener(v->close());root.addView(back);
        LinearLayout actions=new LinearLayout(a);Button notice=new Button(a);notice.setAllCaps(false);notice.setText(t("Aviso general","General announcement"));notice.setOnClickListener(v->a.organizerBroadcast());actions.addView(notice,new LinearLayout.LayoutParams(0,-2,1));root.addView(actions);
        web=new WebView(a);root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setGeolocationEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new LocalActions(),"DeltaXHunt");
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !local(r.getUrl());}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return serve(r.getUrl());}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){r.deny();}
            @Override public void onGeolocationPermissionsShowPrompt(String origin,GeolocationPermissions.Callback cb){
                if(!local(Uri.parse(origin))){cb.invoke(origin,false,false);return;}
                if(granted(Manifest.permission.ACCESS_FINE_LOCATION)||granted(Manifest.permission.ACCESS_COARSE_LOCATION))cb.invoke(origin,true,false);else{if(geo!=null)geo.invoke(ORIGIN,false,false);geo=cb;a.requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},LOCATION);}
            }
        });
        dialog.setContentView(root);dialog.setOnDismissListener(d->dispose());dialog.show();if(dialog.getWindow()!=null)dialog.getWindow().setLayout(-1,-1);
        web.loadUrl(ORIGIN+"/index.html?lang="+(es?"es":"en"));
    }
    private WebResourceResponse serve(Uri u){
        if(!local(u))return blocked();String p=u.getPath();if(p==null||!p.matches("/[A-Za-z0-9_./-]+")||p.contains(".."))return blocked();
        String name=p.substring(1);String mime=name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":name.endsWith(".mjs")||name.endsWith(".js")?"application/javascript":"text/plain";
        try{return new WebResourceResponse(mime,"UTF-8",a.getAssets().open("treasure/"+name));}catch(IOException ex){return blocked();}
    }
    private WebResourceResponse blocked(){return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    boolean permissions(int code){
        if(code==LOCATION){GeolocationPermissions.Callback r=geo;geo=null;if(r!=null)r.invoke(ORIGIN,web!=null&&(granted(Manifest.permission.ACCESS_FINE_LOCATION)||granted(Manifest.permission.ACCESS_COARSE_LOCATION)),false);return true;}return false;
    }
    boolean result(int req,int result,Intent data){return false;}
    public final class LocalActions {
        @JavascriptInterface public void savedPlaces(){a.runOnUiThread(()->{if(web==null)return;List<MapMarker> places=a.treasurePlaces();if(places.isEmpty()){toast(t("Guarda primero un lugar desde el mapa","Save a place from the map first"));return;}String[] labels=places.stream().map(MapMarker::label).toArray(String[]::new);new AlertDialog.Builder(a).setTitle(t("Elegir lugar guardado","Choose saved place")).setItems(labels,(d,i)->{MapMarker p=places.get(i);if(web!=null)web.evaluateJavascript("window.setTreasurePlace("+p.lat()+","+p.lon()+")",null);}).setNegativeButton(t("Cancelar","Cancel"),null).show();});}

    }
    void close(){if(dialog!=null)dialog.dismiss();}
    void pause(){if(web!=null){web.evaluateJavascript("document.dispatchEvent(new Event('visibilitychange'));",null);web.onPause();}}
    void resume(){if(web!=null)web.onResume();}
    private void dispose(){if(geo!=null){geo.invoke(ORIGIN,false,false);geo=null;}if(web!=null){web.removeJavascriptInterface("DeltaXHunt");web.stopLoading();web.destroy();web=null;}dialog=null;}
}
