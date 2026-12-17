package com.deltax.peopleops;
import android.content.Context;
import android.hardware.camera2.*;
import android.os.Handler;
import android.os.Looper;
final class FieldTorch {
    private final CameraManager manager;private String camera;private boolean on=false,morse=false;private final Runnable update;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private int generation=0;
    private final CameraManager.TorchCallback cb=new CameraManager.TorchCallback(){
        @Override public void onTorchModeChanged(String id,boolean enabled){if(id.equals(camera)){on=enabled;update.run();}}
        @Override public void onTorchModeUnavailable(String id){if(id.equals(camera)){generation++;morse=false;on=false;update.run();}}
    };
    FieldTorch(Context c,Runnable u){manager=c.getSystemService(CameraManager.class);update=u;}
    boolean on(){return on;}
    boolean signaling(){return morse;}
    void start(){if(manager==null||camera!=null)return;try{for(String id:manager.getCameraIdList()){CameraCharacteristics a=manager.getCameraCharacteristics(id);if(Boolean.TRUE.equals(a.get(CameraCharacteristics.FLASH_INFO_AVAILABLE))&&Integer.valueOf(CameraCharacteristics.LENS_FACING_BACK).equals(a.get(CameraCharacteristics.LENS_FACING))){camera=id;break;}}if(camera!=null)manager.registerTorchCallback(cb,handler);}catch(Exception ex){camera=null;}}
    private boolean set(boolean enabled){if(camera==null)return false;try{manager.setTorchMode(camera,enabled);on=enabled;update.run();return true;}catch(Exception ex){return false;}}
    boolean toggle(){if(morse){cancelSignal();return true;}return set(!on);}
    boolean signal(String message,int unitMs){
        int[] steps=MorseCode.units(message);if(camera==null||unitMs<200||unitMs>1000)return false;
        cancelSignal();morse=true;int ticket=++generation;update.run();return advance(steps,0,unitMs,ticket);
    }
    private boolean advance(int[] steps,int index,int unit,int ticket){
        if(ticket!=generation||!morse)return false;
        if(index==steps.length){cancelSignal();return true;}
        if(!set(index%2==0)){cancelSignal();return false;}
        handler.postDelayed(()->advance(steps,index+1,unit,ticket),(long)unit*steps[index]);return true;
    }
    void cancelSignal(){generation++;handler.removeCallbacksAndMessages(null);morse=false;set(false);update.run();}
    void stop(){cancelSignal();if(manager!=null&&camera!=null){try{manager.unregisterTorchCallback(cb);}catch(Exception ignored){}}on=false;camera=null;update.run();}
}
