package com.deltax.peopleops;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.*;
import android.bluetooth.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
import java.text.DateFormat;
import java.util.*;

/** Chat panel prototype; no simulated map or fake online state. */
@SuppressLint("MissingPermission")
public final class MainActivity extends Activity {
    private BluetoothAdapter adapter;private ChatStore store;private BluetoothChat session;
    private final LinkedHashMap<String,BluetoothDevice> selected=new LinkedHashMap<>();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private TextView status,contacts,history,notice;private EditText composer;private Spinner recipient;private ScrollView scroll;
    private Button start,stop,choose,send;private final ArrayList<String> addresses=new ArrayList<>();
    private String lastHistory="";private boolean foreground=false;
    private boolean es(){return !Locale.getDefault().getLanguage().equals("en");}
    private String t(String s,String e){return es()?s:e;}
    private TextView text(String s,int size){TextView v=new TextView(this);v.setText(s);v.setTextSize(size);v.setTextColor(Color.rgb(223,232,220));v.setPadding(8,6,8,6);return v;}
    private Button button(String s,Runnable run){Button b=new Button(this);b.setText(s);b.setAllCaps(false);b.setOnClickListener(v->run.run());return b;}
    @Override public void onCreate(Bundle b){
        super.onCreate(b);getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        store=new ChatStore(getApplicationContext());BluetoothManager manager=getSystemService(BluetoothManager.class);adapter=manager==null?null:manager.getAdapter();
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setPadding(12,8,12,12);root.setBackgroundColor(Color.rgb(21,28,26));
        root.addView(text("DELTAX  /  PEOPLEOPS   ·   CHAT",19));
        notice=text(t("Bluetooth directo · solo equipos emparejados y autorizados. Sin Internet. Prototipo de campo; mantenlo abierto en ambos celulares.","Direct Bluetooth · paired, authorized devices only. No Internet. Field prototype; keep open on both phones."),13);root.addView(notice);
        LinearLayout tools=new LinearLayout(this);
        tools.addView(button(t("Emparejar","Pair"),()->startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS))),new LinearLayout.LayoutParams(0,-2,1));
        choose=button(t("Contactos","Contacts"),this::choosePeers);tools.addView(choose,new LinearLayout.LayoutParams(0,-2,1));
        start=button(t("Activar","Start"),this::activate);tools.addView(start,new LinearLayout.LayoutParams(0,-2,1));
        stop=button(t("Detener","Stop"),this::deactivate);tools.addView(stop,new LinearLayout.LayoutParams(0,-2,1));root.addView(tools);
        status=text("",14);contacts=text("",13);root.addView(status);root.addView(contacts);
        recipient=new Spinner(this);root.addView(recipient);recipient.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onItemSelected(AdapterView<?> p,View v,int i,long id){refreshHistory();}public void onNothingSelected(AdapterView<?> p){}});
        history=text("",15);history.setTextIsSelectable(true);scroll=new ScrollView(this);scroll.addView(history);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
        composer=new EditText(this);composer.setHint(t("Escribir mensaje…","Write message…"));composer.setTextColor(Color.WHITE);composer.setHintTextColor(Color.LTGRAY);composer.setMinLines(1);composer.setMaxLines(3);composer.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(Wire.MAX_TEXT)});root.addView(composer);
        send=button(t("Enviar por Bluetooth","Send via Bluetooth"),this::enqueue);root.addView(send);
        setContentView(root);rebuildRecipients();refresh();
    }
    private boolean allowed(){return Build.VERSION.SDK_INT<31||checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)==PackageManager.PERMISSION_GRANTED;}
    private boolean ensureBluetooth(){
        if(adapter==null){toast(t("Bluetooth no disponible","Bluetooth unavailable"));return false;}
        if(!allowed()){requestPermissions(new String[]{Manifest.permission.BLUETOOTH_CONNECT},41);return false;}
        if(!adapter.isEnabled()){toast(t("Activa Bluetooth en Ajustes","Enable Bluetooth in Settings"));startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));return false;}
        return true;
    }
    @Override public void onRequestPermissionsResult(int req,String[] p,int[] g){super.onRequestPermissionsResult(req,p,g);if(req==41&&allowed())choosePeers();else refresh();}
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
            b.append(r.outbound()?t("Yo → ","Me → "):"← ").append(who).append("  ·  ").append(DateFormat.getTimeInstance(DateFormat.SHORT).format(new Date(r.time()))).append('\n').append(r.body());
            if(r.outbound())b.append(r.delivered()?t("  ✓ Recibido","  ✓ Received"):t("  · Pendiente","  · Pending"));b.append("\n\n");
        }}catch(Exception e){b.append(t("Historial no disponible","History unavailable"));}
        String next=b.toString();if(!next.equals(lastHistory)){lastHistory=next;history.setText(next);scroll.post(()->scroll.fullScroll(View.FOCUS_DOWN));}
    }
    private void refresh(){
        if(status==null)return;boolean listening=session!=null&&session.listening();String s=session==null?t("Detenido · cola local","Stopped · local queue"):listening?t("Escuchando por Bluetooth","Bluetooth listening"):session.error().isEmpty()?t("Iniciando…","Starting…"):t("No se pudo escuchar; detener y reintentar","Listener failed; stop and retry");
        try{s+=" · "+t("Pendientes: ","Pending: ")+store.pendingCount();}catch(Exception e){s+=" · DB";}
        status.setText(s);StringBuilder c=new StringBuilder();for(var e:selected.entrySet())c.append(session!=null&&session.recentlySeen(e.getKey())?"● ":"○ ").append(name(e.getValue())).append(session!=null&&session.recentlySeen(e.getKey())?t(" · contacto reciente"," · recently reachable"):t(" · sin contacto reciente"," · no recent contact")).append('\n');contacts.setText(c);
        choose.setEnabled(session==null);start.setEnabled(session==null);stop.setEnabled(session!=null);send.setEnabled(!selected.isEmpty());refreshHistory();
    }
    private void toast(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
    private final Runnable pulse=new Runnable(){public void run(){if(foreground){refresh();ui.postDelayed(this,2000);}}};
    @Override protected void onStart(){super.onStart();foreground=true;ui.post(pulse);}
    @Override protected void onStop(){foreground=false;ui.removeCallbacks(pulse);deactivate();super.onStop();}
    @Override protected void onDestroy(){ui.removeCallbacksAndMessages(null);super.onDestroy();}
}
