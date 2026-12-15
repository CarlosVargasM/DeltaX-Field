package com.deltax.peopleops;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.*;
import android.bluetooth.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.content.res.ColorStateList;
import android.util.TypedValue;
import android.location.*;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
import java.text.DateFormat;
import java.util.*;

/** Map-first local Android prototype; chat remains in the same activity. */
@SuppressLint("MissingPermission")
public final class MainActivity extends Activity {
    private BluetoothAdapter adapter;private ChatStore store;private BluetoothChat session;
    private final LinkedHashMap<String,BluetoothDevice> selected=new LinkedHashMap<>();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private TextView status,contacts,history,notice;private EditText composer;private Spinner recipient;private ScrollView scroll;
    private Button start,stop,choose,send;private final ArrayList<String> addresses=new ArrayList<>();
    private String lastHistory="";private boolean foreground=false;
    private FieldTorch torch;private Button torchButton;private FieldMap fieldMap;private LinearLayout chatPanel;private Button pinButton,chatButton;private TextView mapStatus;private LocationManager locationManager;private LocationListener locationListener;
    private boolean es(){return WelcomeActivity.language(this).equals("es");}
    private String t(String s,String e){return es()?s:e;}
    private TextView text(String s,int size){TextView v=new TextView(this);v.setText(s);v.setTextSize(size);v.setTextColor(Color.rgb(223,232,220));v.setPadding(8,6,8,6);return v;}
    private int dp(float v){return Math.round(v*getResources().getDisplayMetrics().density);}
    private GradientDrawable shape(int color,int border){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(9));d.setStroke(dp(1),border);return d;}
    private void styleButton(Button b,boolean active){b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x446F9F62),shape(active?0xFF3D6942:0xFF243A2D,active?0xFFB8D58B:0xFF45614B),null));b.setTextColor(active?0xFFFFFFFF:0xFFE5F1F0);}
    private Button button(String s,Runnable run){Button b=new Button(this);b.setText(s);b.setAllCaps(false);b.setTextSize(TypedValue.COMPLEX_UNIT_SP,13);b.setTypeface(Typeface.DEFAULT,Typeface.BOLD);b.setMinHeight(dp(48));b.setMinimumHeight(dp(48));b.setMinWidth(0);b.setMinimumWidth(0);b.setPadding(dp(4),dp(4),dp(4),dp(4));b.setGravity(Gravity.CENTER);styleButton(b,false);b.setOnClickListener(v->run.run());return b;}
    private Button fieldButton(String icon,String label,Runnable action){Button b=button(label,action);ToolGlyph glyph=new ToolGlyph(icon);glyph.setBounds(0,0,dp(22),dp(22));b.setCompoundDrawables(null,glyph,null,null);b.setCompoundDrawablePadding(dp(2));b.setTextSize(12);return b;}
    private void switchLanguage(){Runnable go=()->{startActivity(new Intent(this,WelcomeActivity.class));finish();};if(session==null){go.run();return;}new AlertDialog.Builder(this).setMessage(t("Cambiar el idioma detendrá la sesión Bluetooth. Los mensajes guardados se conservan.","Changing language stops the Bluetooth session. Saved messages are retained.")).setNegativeButton(t("Cancelar","Cancel"),null).setPositiveButton(t("Continuar","Continue"),(d,i)->go.run()).show();}
    private LinearLayout.LayoutParams fieldSize(){LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(66),1);lp.setMargins(dp(3),dp(3),dp(3),dp(3));return lp;}
    private LinearLayout.LayoutParams toolSize(){LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(50),1);lp.setMargins(dp(2),dp(2),dp(2),dp(2));return lp;}
    private void help(){new AlertDialog.Builder(this).setTitle(t("Cómo usar PeopleOps","How to use PeopleOps")).setMessage(t("1. GPS: ubica tu posición. Buscar: elige un lugar o escribe coordenadas. Desliza y pellizca el mapa.\n\n2. Marcar: toca un punto del mapa para guardarlo. Compartir: envía una marca autorizada.\n\n3. Chat: empareja y autoriza los teléfonos, activa Bluetooth y envía mensajes sin Internet.\n\n4. Linterna: ilumina el terreno. Mapa: activa o desactiva cartografía en línea. Noche: cambia el contraste.\n\nLa cartografía en línea requiere Internet; las herramientas locales y Bluetooth no.","1. GPS: locate yourself. Search: choose a place or enter coordinates. Pan and pinch.\n\n2. Mark: tap the map to save a point. Share: send an authorized marker.\n\n3. Chat: pair and authorize phones, start Bluetooth and message without Internet.\n\n4. Torch: illuminate the field. Map: toggle online cartography. Night: switch contrast.\n\nOnline maps need Internet; local tools and Bluetooth do not.")).setPositiveButton(t("Entendido","Got it"),null).show();}
    private void searchPlace(){
        EditText query=new EditText(this);query.setSingleLine(true);query.setHint(t("Lugar o latitud, longitud","Place or latitude, longitude"));
        new AlertDialog.Builder(this).setTitle(t("Ir a un lugar","Go to a place")).setMessage(t("Puedes escribir una ciudad, parque o coordenadas. La búsqueda por nombre utiliza el servicio de ubicación disponible en Android.","Enter a city, park or coordinates. Name search uses the available Android location service.")).setView(query).setNegativeButton(t("Cancelar","Cancel"),null).setPositiveButton(t("Buscar","Search"),(d,i)->{
            String q=query.getText().toString().trim();if(q.isEmpty())return;
            try{String[] parts=q.split(",");if(parts.length==2){double la=Double.parseDouble(parts[0].trim()),lo=Double.parseDouble(parts[1].trim());fieldMap.goTo(la,lo);return;}}catch(NumberFormatException ignored){}catch(IllegalArgumentException ex){toast(t("Coordenadas inválidas","Invalid coordinates"));return;}
            if(!Geocoder.isPresent()){toast(t("Búsqueda por nombre no disponible; usa coordenadas","Name search unavailable; enter coordinates"));return;}
            toast(t("Buscando lugar…","Searching place…"));
            new Thread(()->{try{List<Address> found=new Geocoder(this,Locale.forLanguageTag(WelcomeActivity.language(this))).getFromLocationName(q,5);ui.post(()->{if(!foreground||isFinishing())return;if(found==null||found.isEmpty()){toast(t("No se encontró; prueba coordenadas","Not found; try coordinates"));return;}String[] labels=found.stream().map(a->a.getMaxAddressLineIndex()>=0?a.getAddressLine(0):String.format(Locale.US,"%.5f, %.5f",a.getLatitude(),a.getLongitude())).toArray(String[]::new);new AlertDialog.Builder(this).setTitle(t("Seleccionar lugar","Select place")).setItems(labels,(x,j)->{Address a=found.get(j);try{fieldMap.goTo(a.getLatitude(),a.getLongitude());}catch(Exception e){toast(t("Ubicación no válida","Invalid location"));}}).setNegativeButton(t("Cancelar","Cancel"),null).show();});}catch(Exception ex){ui.post(()->toast(t("Búsqueda no disponible; usa coordenadas","Search unavailable; enter coordinates")));}}).start();
        }).show();
    }
    @Override public void onCreate(Bundle b){
        super.onCreate(b);getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        store=new ChatStore(getApplicationContext());BluetoothManager manager=getSystemService(BluetoothManager.class);adapter=manager==null?null:manager.getAdapter();
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setPadding(dp(6),dp(5),dp(6),dp(5));root.setBackgroundColor(0xFF14271C);
        LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);LinearLayout identity=new LinearLayout(this);identity.setOrientation(LinearLayout.VERTICAL);ImageView brand=new ImageView(this);brand.setImageResource(R.drawable.deltax_logo);brand.setScaleType(ImageView.ScaleType.FIT_CENTER);brand.setContentDescription("DeltaX — Agtech · Carbon Credits · Green Finance");identity.addView(brand,new LinearLayout.LayoutParams(dp(116),dp(54)));identity.addView(text("PEOPLEOPS",11));header.addView(identity,new LinearLayout.LayoutParams(0,-2,1));Button helpButton=button(t("?  Ayuda","?  Help"),this::help);header.addView(helpButton,new LinearLayout.LayoutParams(dp(68),dp(48)));Button languageButton=button("ES / EN",this::switchLanguage);header.addView(languageButton,new LinearLayout.LayoutParams(dp(68),dp(48)));root.addView(header);
        LinearLayout navigation=new LinearLayout(this);
        Button search=button(t("Buscar lugar","Search place"),this::searchPlace);ToolGlyph searchIcon=new ToolGlyph("search");searchIcon.setBounds(0,0,dp(20),dp(20));search.setCompoundDrawables(searchIcon,null,null,null);search.setCompoundDrawablePadding(dp(6));navigation.addView(search,toolSize());
        Button gps=button(t("Mi ubicación","My location"),this::locate);ToolGlyph gpsIcon=new ToolGlyph("gps");gpsIcon.setBounds(0,0,dp(20),dp(20));gps.setCompoundDrawables(gpsIcon,null,null,null);gps.setCompoundDrawablePadding(dp(6));navigation.addView(gps,toolSize());root.addView(navigation);
        fieldMap=new FieldMap(this,es(),store,this::mapControls);
        FrameLayout mapFrame=new FrameLayout(this);mapFrame.setBackgroundColor(0xFF203728);mapFrame.addView(fieldMap,new FrameLayout.LayoutParams(-1,-1));root.addView(mapFrame,new LinearLayout.LayoutParams(-1,0,3));
        LinearLayout zoomTools=new LinearLayout(this);zoomTools.setOrientation(LinearLayout.VERTICAL);
        Button plus=button("+",()->fieldMap.zoom(1.6));plus.setTextSize(23);plus.setContentDescription(t("Acercar mapa","Zoom in"));zoomTools.addView(plus,new LinearLayout.LayoutParams(dp(48),dp(48)));
        Button minus=button("−",()->fieldMap.zoom(1/1.6));minus.setTextSize(23);minus.setContentDescription(t("Alejar mapa","Zoom out"));LinearLayout.LayoutParams lower=new LinearLayout.LayoutParams(dp(48),dp(48));lower.topMargin=dp(4);zoomTools.addView(minus,lower);
        FrameLayout.LayoutParams zoomPos=new FrameLayout.LayoutParams(-2,-2,Gravity.END|Gravity.CENTER_VERTICAL);zoomPos.rightMargin=dp(8);mapFrame.addView(zoomTools,zoomPos);
        mapStatus=text("© OpenStreetMap contributors · ODbL",10);mapStatus.setContentDescription(t("Licencia de cartografía OpenStreetMap","OpenStreetMap map license"));mapStatus.setOnClickListener(v->{try{startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://www.openstreetmap.org/copyright")));}catch(Exception ignored){}});root.addView(mapStatus);
        LinearLayout mapTools=new LinearLayout(this);
        Button world=fieldButton("world",t("Mundo","World"),fieldMap::reset);mapTools.addView(world,fieldSize());
        Button theme=fieldButton("night",t("Noche","Night"),()->{});styleButton(theme,true);theme.setOnClickListener(v->{boolean night=fieldMap.toggleTheme();styleButton(theme,night);theme.setText(night?t("Noche","Night"):t("Día","Day"));});mapTools.addView(theme,fieldSize());
        Button base=fieldButton("map",t("Mapa activo","Map on"),()->{});styleButton(base,true);base.setOnClickListener(v->{boolean on=fieldMap.toggleBasemap();styleButton(base,on);base.setText(on?t("Mapa activo","Map on"):t("Mapa apagado","Map off"));});mapTools.addView(base,fieldSize());
        mapTools.addView(fieldButton("clear",t("Borrar marcas","Clear marks"),()->new AlertDialog.Builder(this).setMessage(t("¿Borrar marcas locales?","Clear local markers?")).setPositiveButton(t("Borrar","Clear"),(d,i)->{try{fieldMap.clearPins();}catch(Exception ex){toast(t("No se pudo borrar","Could not clear"));}}).setNegativeButton(t("Cancelar","Cancel"),null).show()),fieldSize());root.addView(mapTools);
        LinearLayout mainTools=new LinearLayout(this);pinButton=fieldButton("mark",t("Marcar","Mark"),fieldMap::togglePin);mainTools.addView(pinButton,fieldSize());
        mainTools.addView(fieldButton("share",t("Compartir","Share"),this::shareMarker),fieldSize());
        chatButton=fieldButton("chat",t("Chat","Chat"),this::toggleChat);mainTools.addView(chatButton,fieldSize());
        torchButton=fieldButton("torch",t("Linterna","Torch"),this::toggleTorch);mainTools.addView(torchButton,fieldSize());root.addView(mainTools);
        torch=new FieldTorch(this,()->{if(torchButton!=null){boolean on=torch!=null&&torch.on();torchButton.setText(on?t("Apagar","Light off"):t("Linterna","Torch"));styleButton(torchButton,on);}});
        chatPanel=new LinearLayout(this);chatPanel.setOrientation(LinearLayout.VERTICAL);root.addView(chatPanel,new LinearLayout.LayoutParams(-1,0,2));chatPanel.setVisibility(View.GONE);
        notice=text(t("Bluetooth directo · solo equipos emparejados y autorizados. Sin Internet. Prototipo de campo; mantenlo abierto en ambos celulares.","Direct Bluetooth · paired, authorized devices only. No Internet. Field prototype; keep open on both phones."),13);chatPanel.addView(notice);
        LinearLayout tools=new LinearLayout(this);
        tools.addView(button(t("Emparejar","Pair"),()->startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS))),new LinearLayout.LayoutParams(0,-2,1));
        choose=button(t("Contactos","Contacts"),this::choosePeers);tools.addView(choose,new LinearLayout.LayoutParams(0,-2,1));
        start=button(t("Activar","Start"),this::activate);tools.addView(start,new LinearLayout.LayoutParams(0,-2,1));
        stop=button(t("Detener","Stop"),this::deactivate);tools.addView(stop,new LinearLayout.LayoutParams(0,-2,1));chatPanel.addView(tools);
        status=text("",14);contacts=text("",13);chatPanel.addView(status);chatPanel.addView(contacts);
        recipient=new Spinner(this);chatPanel.addView(recipient);recipient.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onItemSelected(AdapterView<?> p,View v,int i,long id){refreshHistory();}public void onNothingSelected(AdapterView<?> p){}});
        history=text("",15);history.setTextIsSelectable(true);scroll=new ScrollView(this);scroll.addView(history);chatPanel.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        composer=new EditText(this);composer.setHint(t("Escribir mensaje…","Write message…"));composer.setTextColor(Color.WHITE);composer.setHintTextColor(Color.LTGRAY);composer.setMinLines(1);composer.setMaxLines(3);composer.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(Wire.MAX_TEXT)});chatPanel.addView(composer);
        send=button(t("Enviar por Bluetooth","Send via Bluetooth"),this::enqueue);chatPanel.addView(send);
        setContentView(root);rebuildRecipients();refresh();
    }
    private void toggleTorch(){if(checkSelfPermission(Manifest.permission.CAMERA)!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{Manifest.permission.CAMERA},43);return;}if(!torch.toggle())toast(t("Linterna no disponible","Torch unavailable"));}
    private void shareMarker(){
        List<MapMarker> pins=fieldMap.localPins();if(pins.isEmpty()||selected.isEmpty()){toast(t("Crea una marca y autoriza contactos primero","Create a marker and authorize contacts first"));return;}
        String[] items=pins.stream().map(p->p.label()+" · "+p.encode()).toArray(String[]::new);
        new AlertDialog.Builder(this).setTitle(t("Elegir marca para enviar","Choose marker to send")).setItems(items,(dialog,i)->{
            MapMarker pin=pins.get(i);ArrayList<String> ids=new ArrayList<>(selected.keySet());String[] names=ids.stream().map(id->name(selected.get(id))).toArray(String[]::new);
            new AlertDialog.Builder(this).setTitle(t("Enviar coordenadas a un contacto","Send coordinates to one contact")).setItems(names,(d,j)->{
                new AlertDialog.Builder(this).setMessage(t("¿Compartir las coordenadas de esta marca? Solo ubicaciones públicas autorizadas.","Share this marker's coordinates? Authorized public sites only.")).setPositiveButton(t("Enviar","Send"),(x,y)->{try{store.enqueueMarker(Collections.singletonList(ids.get(j)),pin);toast(t("Marca en cola Bluetooth","Marker in Bluetooth queue"));refresh();}catch(Exception e){toast(t("No se pudo guardar","Could not save"));}}).setNegativeButton(t("Cancelar","Cancel"),null).show();
            }).setNegativeButton(t("Cancelar","Cancel"),null).show();
        }).setNegativeButton(t("Cancelar","Cancel"),null).show();
    }
    private void toggleChat(){boolean open=chatPanel.getVisibility()!=View.VISIBLE;chatPanel.setVisibility(open?View.VISIBLE:View.GONE);chatButton.setText(open?t("Cerrar chat","Close chat"):t("Chat","Chat"));styleButton(chatButton,open);}
    private void mapControls(){if(pinButton!=null){pinButton.setText(fieldMap.placing()?t("Toca mapa","Tap map"):t("Marcar","Mark"));styleButton(pinButton,fieldMap.placing());}}
    private void locate(){
        if(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED&&checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},42);return;}
        stopLocation();locationManager=getSystemService(LocationManager.class);if(locationManager==null)return;
        try{String provider=locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)&&checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED?LocationManager.GPS_PROVIDER:LocationManager.NETWORK_PROVIDER;
            if(!locationManager.isProviderEnabled(provider)){toast(t("Ubicación no disponible","Location unavailable"));return;}
            locationListener=new LocationListener(){public void onLocationChanged(Location l){fieldMap.position(l);stopLocation();toast(t("GPS local · no compartido","Local location · not shared"));}public void onStatusChanged(String p,int s,Bundle b){}public void onProviderEnabled(String p){}public void onProviderDisabled(String p){stopLocation();}};
            locationManager.requestLocationUpdates(provider,1000,0,locationListener,Looper.getMainLooper());toast(t("Buscando posición local…","Finding local position…"));
            ui.postDelayed(()->{if(locationListener!=null){stopLocation();toast(t("Sin posición disponible","No location fix"));}},20000);
        }catch(Exception ex){stopLocation();toast(t("Ubicación no disponible","Location unavailable"));}
    }
    private void stopLocation(){if(locationManager!=null&&locationListener!=null){try{locationManager.removeUpdates(locationListener);}catch(Exception ignored){}locationListener=null;}}
    private boolean allowed(){return Build.VERSION.SDK_INT<31||checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)==PackageManager.PERMISSION_GRANTED;}
    private boolean ensureBluetooth(){
        if(adapter==null){toast(t("Bluetooth no disponible","Bluetooth unavailable"));return false;}
        if(!allowed()){requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT},41);return false;}
        if(!adapter.isEnabled()){toast(t("Activa Bluetooth en Ajustes","Enable Bluetooth in Settings"));startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));return false;}
        return true;
    }
    @Override public void onRequestPermissionsResult(int req,String[] p,int[] g){super.onRequestPermissionsResult(req,p,g);if(req==41&&allowed())choosePeers();else if(req==43&&checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED){torch.stop();torch.start();toggleTorch();}else if(req==42&&g.length>0&&(checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED||checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED))locate();else refresh();}
    private String name(BluetoothDevice d){try{String n=d.getName();return (n==null||n.trim().isEmpty()?"Bluetooth":n)+" · "+d.getAddress().substring(12);}catch(Exception e){return "Bluetooth";}}
    private void choosePeers(){
        if(session!=null||!ensureBluetooth())return;
        List<BluetoothDevice> devices=new ArrayList<>(adapter.getBondedDevices());devices.sort(Comparator.comparing(BluetoothDevice::getAddress));
        if(devices.isEmpty()){toast(t("Empareja el otro celular primero","Pair the other phone first"));return;}
        String[] labels=devices.stream().map(this::name).toArray(String[]::new);boolean[] flags=new boolean[devices.size()];for(int i=0;i<flags.length;i++)flags[i]=selected.containsKey(devices.get(i).getAddress());
        new AlertDialog.Builder(this).setTitle(t("Autorizar contactos Bluetooth (máx. 8)","Authorize Bluetooth contacts (max 8)")).setMultiChoiceItems(labels,flags,(d,i,on)->flags[i]=on)
            .setPositiveButton(t("Aceptar","OK"),(d,w)->{int n=0;for(boolean f:flags)if(f)n++;if(n>8){toast(t("Máximo 8 contactos","Maximum 8 contacts"));return;}selected.clear();for(int i=0;i<flags.length;i++)if(flags[i])selected.put(devices.get(i).getAddress(),devices.get(i));rebuildRecipients();refresh();})
            .setNegativeButton(t("Cancelar","Cancel"),null).show();
    }
    private void rebuildRecipients(){
        addresses.clear();ArrayList<String> names=new ArrayList<>();addresses.add("");names.add(t("Todos los autorizados (envíos individuales)","All authorized (individual sends)"));
        for(var e:selected.entrySet()){addresses.add(e.getKey());names.add(name(e.getValue()));}
        ArrayAdapter<String> items=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,names);recipient.setAdapter(items);if(addresses.size()>1)recipient.setSelection(1);
    }
    private void activate(){
        if(session!=null||!ensureBluetooth())return;if(selected.isEmpty()){choosePeers();return;}
        session=new BluetoothChat(adapter,store,selected,()->ui.post(()->{if(foreground)refresh();}));refresh();
    }
    private void deactivate(){BluetoothChat old=session;session=null;if(old!=null)old.close();refresh();}
    private String activePeer(){int i=recipient.getSelectedItemPosition();return i>0&&i<addresses.size()?addresses.get(i):null;}
    private void enqueue(){
        if(selected.isEmpty())return;String body=composer.getText().toString().trim();if(!Wire.validText(body)){toast(t("Escribe un mensaje válido","Enter a valid message"));return;}
        String peer=activePeer();try{store.enqueue(peer==null?selected.keySet():Collections.singletonList(peer),body);composer.setText("");refresh();}catch(Exception e){toast(t("No se pudo guardar el mensaje","Message could not be saved"));}
    }
    private void refreshHistory(){
        if(history==null||store==null)return;StringBuilder b=new StringBuilder();
        try{for(ChatStore.Row r:store.history(activePeer())){
            String who=selected.containsKey(r.peer())?name(selected.get(r.peer())):r.peer().substring(Math.max(0,r.peer().length()-5));
            b.append(r.outbound()?t("Yo → ","Me → "):"← ").append(who).append("  ·  ").append(DateFormat.getTimeInstance(DateFormat.SHORT,Locale.forLanguageTag(WelcomeActivity.language(this))).format(new Date(r.time()))).append('\n').append(r.type()==Wire.MARKER?t("Marca: ","Marker: ")+r.body():r.body());
            if(r.outbound())b.append(r.delivered()?t("  ✓ Recibido","  ✓ Received"):t("  · Pendiente","  · Pending"));b.append("\n\n");
        }}catch(Exception e){b.append(t("Historial no disponible","History unavailable"));}
        String next=b.toString();if(!next.equals(lastHistory)){lastHistory=next;history.setText(next);scroll.post(()->scroll.fullScroll(View.FOCUS_DOWN));}
    }
    private void refresh(){
        if(status==null)return;boolean listening=session!=null&&session.listening();String s=session==null?t("Detenido · cola local","Stopped · local queue"):listening?t("Escuchando por Bluetooth","Bluetooth listening"):session.error().isEmpty()?t("Iniciando…","Starting…"):t("No se pudo escuchar; detener y reintentar","Listener failed; stop and retry");
        try{s+=" · "+t("Pendientes: ","Pending: ")+store.pendingCount();}catch(Exception e){s+=" · DB";}
        status.setText(s);StringBuilder c=new StringBuilder();for(var e:selected.entrySet())c.append(session!=null&&session.recentlySeen(e.getKey())?"● ":"○ ").append(name(e.getValue())).append(session!=null&&session.recentlySeen(e.getKey())?t(" · contacto reciente"," · recently reachable"):t(" · sin contacto reciente"," · no recent contact")).append('\n');contacts.setText(c);
        choose.setEnabled(session==null);start.setEnabled(session==null);stop.setEnabled(session!=null);send.setEnabled(!selected.isEmpty());refreshHistory();if(fieldMap!=null)fieldMap.refreshPins();
    }
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
    private final Runnable pulse=new Runnable(){public void run(){if(foreground){refresh();ui.postDelayed(this,2000);}}};
    @Override protected void onStart(){super.onStart();foreground=true;if(fieldMap!=null)fieldMap.mapActive(true);if(torch!=null)torch.start();ui.post(pulse);}
    @Override protected void onStop(){foreground=false;if(fieldMap!=null)fieldMap.mapActive(false);if(torch!=null)torch.stop();ui.removeCallbacks(pulse);stopLocation();fieldMap.clearPosition();deactivate();super.onStop();}
    @Override protected void onDestroy(){ui.removeCallbacksAndMessages(null);if(fieldMap!=null)fieldMap.close();super.onDestroy();}
}
