package com.deltax.peopleops;
import android.content.*;
import android.graphics.Typeface;
import android.widget.*;
import android.view.*;
import android.graphics.Color;

/** Player registration, four questions and earned virtual rewards in the operational map screen. */
final class AfciaHuntPanel extends ScrollView {
    private final Context context;private final boolean es;private final Runnable announce;private final SharedPreferences prefs;
    private final LinearLayout body;private String name;private int progress;private String feedback="";
    AfciaHuntPanel(Context c,boolean spanish,Runnable notice){
        super(c);context=c;es=spanish;announce=notice;prefs=c.getSharedPreferences("afcia-hunt-v1",Context.MODE_PRIVATE);
        name=prefs.getString("player","");progress=Math.max(0,Math.min(4,prefs.getInt("progress",0)));
        setFillViewport(true);setBackgroundColor(c.getColor(R.color.deltax_operational_background));body=new LinearLayout(c);body.setOrientation(LinearLayout.VERTICAL);body.setPadding(dp(10),dp(4),dp(10),dp(8));addView(body,new ScrollView.LayoutParams(-1,-2));render();
    }
    private int dp(float x){return Math.round(x*getResources().getDisplayMetrics().density);}
    private String t(String s,String e){return es?s:e;}
    private TextView text(String s,int size,boolean bold){TextView v=new TextView(context);v.setText(s);v.setTextSize(size);v.setTextColor(0xFFF1F2E7);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);v.setPadding(0,dp(3),0,dp(3));return v;}
    private Button button(String s,Runnable action){Button b=new Button(context);b.setAllCaps(false);b.setText(s);b.setTextSize(14);b.setTextColor(Color.WHITE);b.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xFF31513D));b.setMinHeight(dp(40));b.setOnClickListener(v->action.run());return b;}
    private void persist(){prefs.edit().putString("player",name).putInt("progress",progress).apply();}
    private void render(){
        body.removeAllViews();
        body.addView(text(t("BÚSQUEDA DEL TESORO · AFCIA","TREASURE HUNT · AFCIA"),15,true));
        if(name.isEmpty()){
            EditText input=new EditText(context);input.setSingleLine(true);input.setHint(t("Nombre del jugador","Player name"));input.setTextColor(Color.WHITE);input.setHintTextColor(0xFFB8C9BE);input.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(60)});body.addView(input);
            body.addView(button(t("Comenzar a jugar","Start playing"),()->{String entered=input.getText().toString().trim();if(entered.isEmpty()){input.setError(t("Escribe tu nombre","Enter your name"));return;}name=entered;progress=0;persist();render();}));return;
        }
        body.addView(text(name+"  ·  "+t("Premios","Rewards")+" "+progress+"/4",15,true));
        ProgressBar bar=new ProgressBar(context,null,android.R.attr.progressBarStyleHorizontal);bar.setMax(4);bar.setProgress(progress);body.addView(bar,new LinearLayout.LayoutParams(-1,dp(8)));
        if(progress>0){StringBuilder earned=new StringBuilder();for(int i=0;i<progress;i++){var q=AfciaChallenges.ITEMS[i];if(i>0)earned.append("  ·  ");earned.append("✓ ").append(t(q.rewardEs(),q.rewardEn()));}body.addView(text(earned.toString(),13,false));}
        if(!feedback.isEmpty())body.addView(text(feedback,14,true));
        if(progress==4){body.addView(text(t("¡Tesoro final! Guardián de la Resiliencia Climática","Final treasure! Climate Resilience Guardian"),20,true));body.addView(text(t("Completaste los cuatro desafíos de adaptación climática.","You completed the four climate adaptation challenges."),14,false));}
        else{
            int index=progress;var q=AfciaChallenges.ITEMS[index];
            body.addView(text(t("Pista ","Clue ")+(index+1)+"/4 · "+t(q.themeEs(),q.themeEn()),16,true));
            body.addView(text(t(q.clueEs(),q.clueEn()),14,false));
            body.addView(text(t(q.questionEs(),q.questionEn()),15,true));
            String[] options=es?q.optionsEs():q.optionsEn();
            for(int i=0;i<options.length;i++){final int choice=i;body.addView(button(options[i],()->{
                if(index!=progress)return;
                int next=AfciaChallenges.advance(index,choice);
                if(next==index){feedback=t("Intenta de nuevo. No has perdido tu progreso.","Try again. Your progress is saved.");render();return;}
                progress=next;feedback=t("¡Correcto! Premio: ","Correct! Reward: ")+t(q.rewardEs(),q.rewardEn())+". "+t(q.feedbackEs(),q.feedbackEn());persist();render();scrollTo(0,0);
            }));}
        }
        LinearLayout actions=new LinearLayout(context);
        actions.addView(button(t("Cambiar jugador","Change player"),()->new android.app.AlertDialog.Builder(context).setMessage(t("¿Iniciar una partida nueva en este teléfono? Se reemplazará la partida local.","Start a new game on this phone? The local game will be replaced.")).setNegativeButton(t("Cancelar","Cancel"),null).setPositiveButton(t("Cambiar","Change"),(d,i)->{name="";progress=0;feedback="";persist();render();}).show()),new LinearLayout.LayoutParams(0,-2,1));
        actions.addView(button(t("Aviso general","General notice"),announce),new LinearLayout.LayoutParams(0,-2,1));body.addView(actions);
    }
}
