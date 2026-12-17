package com.deltax.peopleops;
import android.content.Context;
import android.graphics.*;
import android.media.*;
import android.os.*;
import android.view.View;

/** Original gold trophy, animated balloons and a short original major-key victory chime. */
final class VictoryCelebration extends View {
    private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
    private final int[] colors={0xFFEB6369,0xFF4BADD5,0xFFFFC44B,0xFF6CBF87,0xFFAA85D5};
    private final Handler handler=new Handler(Looper.getMainLooper());
    private long started=0;private AudioTrack audio;
    VictoryCelebration(Context c){super(c);setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_YES);}
    void start(boolean sound){stop();started=SystemClock.uptimeMillis();invalidate();if(sound)play();}
    void stop(){started=0;handler.removeCallbacksAndMessages(null);if(audio!=null){try{audio.stop();}catch(Exception ignored){}audio.release();audio=null;}invalidate();}
    @Override protected void onDetachedFromWindow(){stop();super.onDetachedFromWindow();}
    private void fill(int color){p.setShader(null);p.setStyle(Paint.Style.FILL);p.setColor(color);}
    @Override protected void onDraw(Canvas c){super.onDraw(c);float scale=Math.min(getWidth()/340f,getHeight()/270f);int save=c.save();c.translate((getWidth()-340*scale)/2,(getHeight()-270*scale)/2);c.scale(scale,scale);
        float elapsed=started==0?0:(SystemClock.uptimeMillis()-started)/1000f;
        for(int i=0;i<12;i++){float x=i%2==0?22+(i%3)*20:278+(i%3)*20;float y=started==0?35+(i*43)%205:280-((elapsed*62+i*51)%310);float wave=(float)Math.sin(elapsed*2+i)*7;
            float bx=x+wave;fill(colors[i%colors.length]);c.drawOval(bx-12,y-17,bx+12,y+17,p);Path knot=new Path();knot.moveTo(bx,y+15);knot.lineTo(bx-4,y+22);knot.lineTo(bx+4,y+22);knot.close();c.drawPath(knot,p);
            fill(0x88FFFFFF);c.drawOval(bx-7,y-11,bx-3,y-2,p);p.setColor(0xFF87938A);p.setStrokeWidth(1.2f);p.setStyle(Paint.Style.STROKE);Path string=new Path();string.moveTo(bx,y+22);string.cubicTo(bx-10,y+30,bx+10,y+38,bx,y+48);c.drawPath(string,p);}
        fill(0x24E4AA2D);c.drawCircle(170,125,105,p);fill(0x22E4AA2D);c.drawCircle(170,125,91,p);
        p.setStyle(Paint.Style.STROKE);p.setColor(0xFFB87B19);p.setStrokeWidth(13);p.setStrokeCap(Paint.Cap.ROUND);
        c.drawArc(79,56,143,136,70,250,false,p);c.drawArc(197,56,261,136,-140,250,false,p);
        p.setStyle(Paint.Style.FILL);p.setShader(new LinearGradient(112,0,224,0,new int[]{0xFFD88A1D,0xFFFFE59A,0xFFF8C34B,0xFFB67816},null,Shader.TileMode.CLAMP));
        Path cup=new Path();cup.moveTo(108,48);cup.lineTo(232,48);cup.lineTo(222,102);cup.cubicTo(218,136,196,152,170,158);cup.cubicTo(144,152,122,136,118,102);cup.close();c.drawPath(cup,p);
        c.drawRoundRect(155,151,185,198,7,7,p);c.drawRoundRect(130,190,210,209,8,8,p);
        fill(0xFF81551B);c.drawRoundRect(113,207,227,232,7,7,p);fill(0xFFFFD76A);c.drawRoundRect(130,213,210,226,4,4,p);
        fill(0xFFFFF2B9);c.drawRoundRect(108,44,232,56,5,5,p);Path star=new Path();for(int j=0;j<10;j++){double a=-Math.PI/2+j*Math.PI/5;float r=j%2==0?24:10;float x=170+(float)Math.cos(a)*r,y=104+(float)Math.sin(a)*r;if(j==0)star.moveTo(x,y);else star.lineTo(x,y);}star.close();c.drawPath(star,p);
        c.restoreToCount(save);if(started!=0&&elapsed<9)postInvalidateOnAnimation();else if(started!=0){started=0;invalidate();}
    }
    private void play(){try{
        final int rate=22050;final double[] notes={523.25,659.25,783.99,1046.50,783.99,1046.50};int samples=(int)(rate*1.65);short[] pcm=new short[samples];
        for(int i=0;i<samples;i++){double time=i/(double)rate;int index=Math.min(notes.length-1,(int)(time/.21));double age=time-index*.21;double duration=index==notes.length-1?.6:.21;double envelope=Math.max(0,Math.min(1,age/.018))*Math.max(0,1-age/duration);double wave=Math.sin(2*Math.PI*notes[index]*time)+.20*Math.sin(4*Math.PI*notes[index]*time);if(index==notes.length-1)wave+=.33*Math.sin(2*Math.PI*659.25*time)+.33*Math.sin(2*Math.PI*783.99*time);pcm[i]=(short)(wave*envelope*7600);}
        audio=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()).setAudioFormat(new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(rate).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).setBufferSizeInBytes(pcm.length*2).setTransferMode(AudioTrack.MODE_STATIC).build();
        if(audio.getState()!=AudioTrack.STATE_INITIALIZED){audio.release();audio=null;return;}
        if(audio.write(pcm,0,pcm.length)!=pcm.length){audio.release();audio=null;return;}audio.play();
        handler.postDelayed(()->{if(audio!=null){try{audio.stop();}catch(Exception ignored){}audio.release();audio=null;}},2000);
    }catch(Exception ignored){if(audio!=null){audio.release();audio=null;}}}
}
