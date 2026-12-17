package com.deltax.peopleops;
import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.location.Location;
import android.os.SystemClock;
import android.widget.*;
import android.view.*;
import java.util.*;

/** Map-first AFCIA game. Real stations are configured on site; no invented coordinates. */
final class AfciaHuntPanel extends ScrollView {
    private static final int RADIUS=30;
    private static final String[] ICONS={"forest","water","biodiversity","soil"};
    private final Context context;private final boolean es;private final Runnable announce,locate;private final FieldMap map;private final SharedPreferences prefs;
    private final LinearLayout body;private String name;private int progress;private boolean rewardPending=false,arrived=false;private String feedback="";private Location fix;private TextView distanceLabel;private Button arrival;
    private final MapMarker[] stations=new MapMarker[4];
    AfciaHuntPanel(Context c,boolean spanish,Runnable notice,FieldMap fieldMap,Runnable gps){
        super(c);context=c;es=spanish;announce=notice;map=fieldMap;locate=gps;prefs=c.getSharedPreferences("afcia-stations-v2",Context.MODE_PRIVATE);
        name=prefs.getString("player",c.getSharedPreferences("afcia-hunt-v1",Context.MODE_PRIVATE).getString("player",""));progress=Math.max(0,Math.min(4,prefs.getInt("progress",0)));rewardPending=prefs.getBoolean("rewardPending",false)&&progress>0;
        for(int i=0;i<4;i++){String raw=prefs.getString("station"+i,"");try{String[] xy=raw.split(",");if(xy.length==2){double lat=Double.parseDouble(xy[0]),lon=Double.parseDouble(xy[1]);if(BioMuseoMap.contains(lat,lon))stations[i]=new MapMarker(lon,lat,theme(i));}}catch(Exception ignored){}}
        setFillViewport(true);setBackgroundColor(c.getColor(R.color.deltax_operational_background));body=new LinearLayout(c);body.setOrientation(LinearLayout.VERTICAL);body.setPadding(dp(12),dp(4),dp(12),dp(8));addView(body,new ScrollView.LayoutParams(-1,-2));render();
    }
    private int dp(float x){return Math.round(x*getResources().getDisplayMetrics().density);}
    private String t(String s,String e){return es?s:e;}
    private String theme(int i){var q=AfciaChallenges.ITEMS[i];return t(q.themeEs(),q.themeEn());}
    private String reward(int i){var q=AfciaChallenges.ITEMS[i];return t(q.rewardEs(),q.rewardEn());}
    private TextView text(String s,int size,boolean bold){TextView v=new TextView(context);v.setText(s);v.setTextSize(size);v.setTextColor(0xFFF1F2E7);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);v.setPadding(0,dp(3),0,dp(3));return v;}
    private GradientDrawable shape(int fill,int border){GradientDrawable d=new GradientDrawable();d.setColor(fill);d.setCornerRadius(dp(10));d.setStroke(dp(1),border);return d;}
    private Button button(String icon,String s,Runnable action){Button b=new Button(context);b.setAllCaps(false);b.setText(s);b.setTextSize(14);b.setTextColor(Color.WHITE);b.setBackground(shape(0xFF31513D,0xFF66876A));b.setPadding(dp(10),dp(5),dp(10),dp(5));b.setMinHeight(dp(44));if(icon!=null){ToolGlyph glyph=new ToolGlyph(icon);glyph.setBounds(0,0,dp(23),dp(23));b.setCompoundDrawables(glyph,null,null,null);b.setCompoundDrawablePadding(dp(6));}b.setOnClickListener(v->action.run());return b;}
    private void add(Button b){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.topMargin=dp(5);body.addView(b,p);}
    private void persist(){prefs.edit().putString("player",name).putInt("progress",progress).putBoolean("rewardPending",rewardPending).apply();}
    private boolean configured(){for(MapMarker p:stations)if(p==null)return false;return true;}
    void open(){fix=map.currentFix();arrived=false;render();}
    void closed(){map.huntTarget(null);arrived=false;fix=null;}
    void location(Location l){fix=l==null?null:new Location(l);updateDistance();}
    private boolean fresh(){return fix!=null&&fix.hasAccuracy()&&fix.getAccuracy()<=25&&fix.getElapsedRealtimeNanos()>0&&SystemClock.elapsedRealtimeNanos()-fix.getElapsedRealtimeNanos()<=30_000_000_000L;}
    private float distance(MapMarker p){if(fix==null||p==null)return Float.NaN;float[] result=new float[1];Location.distanceBetween(fix.getLatitude(),fix.getLongitude(),p.lat(),p.lon(),result);return result[0];}
    private boolean near(){return progress<4&&configured()&&fresh()&&distance(stations[progress])+fix.getAccuracy()<=RADIUS;}
    private void updateDistance(){if(distanceLabel==null)return;float d=progress<4?distance(stations[progress]):Float.NaN;distanceLabel.setText(!fresh()?t("Buscando GPS preciso…","Finding accurate GPS…"):near()?t("Estás en la estación","You are at the station"):t("Distancia: ","Distance: ")+Math.round(d)+" m");if(arrival!=null)arrival.setEnabled(near());}
    private void setup(){LinearLayout list=new LinearLayout(context);list.setOrientation(LinearLayout.VERTICAL);list.setPadding(dp(12),dp(8),dp(12),dp(8));AlertDialog[] dialog=new AlertDialog[1];
        for(int i=0;i<4;i++){final int index=i;Button b=button(ICONS[i],(i+1)+". "+theme(i)+(stations[i]!=null?" ✓":""),()->{dialog[0].dismiss();chooseStation(index);});list.addView(b,new LinearLayout.LayoutParams(-1,dp(48)));}
        dialog[0]=new AlertDialog.Builder(context).setTitle(t("Configurar estaciones · organizador","Configure stations · organizer")).setMessage(t("Selecciona cuatro puntos seguros y autorizados del BioMuseo. Usa marcas guardadas o tu ubicación GPS en cada estación.","Select four safe, authorized BioMuseo points. Use saved marks or your GPS position at each station.")).setView(list).setNegativeButton(t("Cerrar","Close"),null).show();
    }
    private void chooseStation(int i){ArrayList<MapMarker> places=new ArrayList<>();for(MapMarker p:map.localPins())if(BioMuseoMap.contains(p.lat(),p.lon()))places.add(p);String[] choices=new String[places.size()+1];choices[0]=t("Usar mi ubicación GPS","Use my GPS position");for(int j=0;j<places.size();j++)choices[j+1]=places.get(j).label();
        new AlertDialog.Builder(context).setTitle((i+1)+". "+theme(i)).setItems(choices,(d,j)->{if(j==0){if(!fresh()||!BioMuseoMap.contains(fix.getLatitude(),fix.getLongitude())){Toast.makeText(context,t("Necesitas GPS preciso dentro del BioMuseo","Accurate GPS inside BioMuseo required"),Toast.LENGTH_LONG).show();locate.run();return;}confirmStation(i,fix.getLatitude(),fix.getLongitude());}else{MapMarker p=places.get(j-1);confirmStation(i,p.lat(),p.lon());}}).setNegativeButton(t("Cancelar","Cancel"),null).show();
    }
    private void confirmStation(int i,double lat,double lon){for(int j=0;j<4;j++){if(j!=i&&stations[j]!=null){float[] m=new float[1];Location.distanceBetween(lat,lon,stations[j].lat(),stations[j].lon(),m);if(m[0]<60){Toast.makeText(context,t("Elige una estación diferente, a más de 60 m de las demás","Choose another station more than 60 m from the others"),Toast.LENGTH_LONG).show();return;}}}new AlertDialog.Builder(context).setTitle(theme(i)).setMessage(t("¿Confirmas que el lugar es accesible, seguro y está autorizado para el juego?","Confirm this place is accessible, safe and authorized for the game?")).setNegativeButton(t("Cancelar","Cancel"),null).setPositiveButton(t("Confirmar","Confirm"),(d,j)->{stations[i]=new MapMarker(lon,lat,theme(i));prefs.edit().putString("station"+i,lat+","+lon).apply();arrived=false;render();setup();}).show();}
    private void render(){body.removeAllViews();distanceLabel=null;arrival=null;map.huntTarget(null);
        if(name.isEmpty()){
            body.addView(text(t("BÚSQUEDA DEL TESORO · AFCIA","TREASURE HUNT · AFCIA"),16,true));
            body.addView(text(t("Recorre 4 estaciones, responde sus preguntas y gana 4 premios para convertirte en Guardián de la Resiliencia Climática.","Visit 4 stations, answer their questions and earn 4 rewards to become a Climate Resilience Guardian."),14,false));
            EditText input=new EditText(context);input.setSingleLine(true);input.setHint(t("Tu nombre","Your name"));input.setTextColor(0xFF17251D);input.setHintTextColor(0xFF53665B);input.setBackground(shape(0xFFF3F5ED,0xFF92A898));input.setPadding(dp(12),dp(10),dp(12),dp(10));input.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(60)});body.addView(input,new LinearLayout.LayoutParams(-1,dp(48)));
            add(button("next",t("Comenzar aventura","Start adventure"),()->{String entered=input.getText().toString().trim();if(entered.isEmpty()){input.setError(t("Escribe tu nombre","Enter your name"));return;}name=entered;progress=0;persist();((android.view.inputmethod.InputMethodManager)context.getSystemService(Context.INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(input.getWindowToken(),0);render();}));return;
        }
        body.addView(text(name+" · "+t("Estaciones y premios","Stations and rewards")+" "+progress+"/4",14,true));
        LinearLayout track=new LinearLayout(context);for(int i=0;i<4;i++){final int index=i;LinearLayout cell=new LinearLayout(context);cell.setOrientation(LinearLayout.VERTICAL);cell.setGravity(Gravity.CENTER);ImageView icon=new ImageView(context);icon.setImageDrawable(new ToolGlyph(ICONS[i]));icon.setAlpha(i<progress?1f:i==progress?0.9f:0.4f);cell.addView(icon,new LinearLayout.LayoutParams(dp(27),dp(27)));TextView label=text((i<progress?"✓ ":i==progress?"● ":"🔒 ")+(i+1)+". "+theme(i),10,true);label.setGravity(Gravity.CENTER);cell.addView(label);cell.setContentDescription(theme(i)+(i<progress?t(" · Premio ganado"," · Reward earned"):i==progress?t(" · Actual"," · Current"):t(" · Bloqueada"," · Locked")));cell.setOnClickListener(v->{if(index<progress)new AlertDialog.Builder(context).setTitle(reward(index)).setMessage(t("Premio conseguido","Reward earned")).setPositiveButton("OK",null).show();});track.addView(cell,new LinearLayout.LayoutParams(0,-2,1));}body.addView(track);
        if(rewardPending){int i=progress-1;var q=AfciaChallenges.ITEMS[i];body.addView(text(t("¡Correcto, "+name+"!","Correct, "+name+"!"),19,true));body.addView(text("🏅 "+reward(i),18,true));body.addView(text(t(q.feedbackEs(),q.feedbackEn()),13,false));add(button("next",progress==4?t("Abrir tesoro final","Open final treasure"):t("Siguiente estación","Next station"),()->{rewardPending=false;arrived=false;feedback="";persist();render();scrollTo(0,0);}));return;}
        if(progress==4){body.addView(text("🏆 "+t("¡FELICITACIONES, ","CONGRATULATIONS, ")+name+"!",22,true));body.addView(text(t("¡Eres un campeón!","You are a champion!"),20,true));body.addView(text(t("Guardián de la Resiliencia Climática","Climate Resilience Guardian"),18,true));body.addView(text(t("4 estaciones · 4 premios · Tesoro conquistado","4 stations · 4 rewards · Treasure won"),14,true));for(int i=0;i<4;i++)body.addView(text("✓ "+reward(i),13,false));add(button("user",t("Nueva partida","New game"),this::newPlayer));return;}
        if(!configured()){body.addView(text(t("Recorrido pendiente de configurar","Route not configured yet"),16,true));body.addView(text(t("Las cuatro estaciones deben fijarse en terreno antes de iniciar. No se usarán ubicaciones ficticias.","Four stations must be set on site before starting. No fictitious locations are used."),13,false));add(button("settings",t("Configurar estaciones","Set stations"),this::setup));add(button("user",t("Cambiar jugador","Change player"),this::newPlayer));return;}
        int index=progress;var q=AfciaChallenges.ITEMS[index];map.huntTarget(stations[index]);body.addView(text(t("Estación ","Station ")+(index+1)+"/4 · "+theme(index),17,true));
        if(!arrived){body.addView(text(t(q.clueEs(),q.clueEn()),14,false));distanceLabel=text("",14,true);body.addView(distanceLabel);arrival=button("gps",t("Llegué a la estación","I reached the station"),()->{if(!near()){updateDistance();return;}arrived=true;render();scrollTo(0,0);});add(arrival);updateDistance();LinearLayout actions=new LinearLayout(context);actions.addView(button("mark",t("Ver estación","View station"),()->map.centerMarker(stations[index])),new LinearLayout.LayoutParams(0,-2,1));actions.addView(button("gps",t("Mi GPS","My GPS"),locate),new LinearLayout.LayoutParams(0,-2,1));body.addView(actions);}
        else{body.addView(text(t(q.questionEs(),q.questionEn()),16,true));String[] options=es?q.optionsEs():q.optionsEn();if(!feedback.isEmpty())body.addView(text(feedback,13,true));for(int i=0;i<options.length;i++){final int choice=i;add(button(null,options[i],()->{if(index!=progress)return;int next=AfciaChallenges.advance(index,choice);if(next==index){feedback=t("Inténtalo de nuevo.","Try again.");render();return;}if(!near()){arrived=false;feedback="";render();return;}progress=next;rewardPending=true;arrived=false;feedback="";persist();render();scrollTo(0,0);}));}}
        LinearLayout actions=new LinearLayout(context);actions.addView(button("settings",t("Estaciones","Stations"),this::setup),new LinearLayout.LayoutParams(0,-2,1));actions.addView(button("chat",t("Aviso","Notice"),announce),new LinearLayout.LayoutParams(0,-2,1));body.addView(actions);
    }
    private void newPlayer(){new AlertDialog.Builder(context).setMessage(t("¿Iniciar una partida nueva? Se reemplazará la partida local.","Start a new game? The local game will be replaced.")).setNegativeButton(t("Cancelar","Cancel"),null).setPositiveButton(t("Continuar","Continue"),(d,i)->{name="";progress=0;rewardPending=false;arrived=false;feedback="";persist();render();}).show();}
}
