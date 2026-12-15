package com.deltax.peopleops;
import android.content.Context;
import android.hardware.camera2.*;
import android.os.Handler;
import android.os.Looper;
final class FieldTorch {
    private final CameraManager manager;private String camera;private boolean on=false;private final Runnable update;
    private final CameraManager.TorchCallback cb=new CameraManager.TorchCallback(){
        @Override public void onTorchModeChanged(String id,boolean enabled){if(id.equals(camera)){on=enabled;update.run();}}
        @Override public void onTorchModeUnavailable(String id){if(id.equals(camera)){on=false;update.run();}}
    };
    FieldTorch(Context c,Runnable u){manager=c.getSystemService(CameraManager.class);update=u;}
    boolean on(){return on;}
    void start(){if(manager==null)return;try{for(String id:manager.getCameraIdList()){CameraCharacteristics a=manager.getCameraCharacteristics(id);if(Boolean.TRUE.equals(a.get(CameraCharacteristics.FLASH_INFO_AVAILABLE))&&Integer.valueOf(CameraCharacteristics.LENS_FACING_BACK).equals(a.get(CameraCharacteristics.LENS_FACING))){camera=id;break;}}if(camera!=null)manager.registerTorchCallback(cb,new Handler(Looper.getMainLooper()));}catch(Exception ex){camera=null;}}
    boolean toggle(){if(camera==null)return false;try{manager.setTorchMode(camera,!on);return true;}catch(Exception ex){return false;}}
    void stop(){if(manager!=null&&camera!=null){try{manager.setTorchMode(camera,false);}catch(Exception ignored){}try{manager.unregisterTorchCallback(cb);}catch(Exception ignored){}}on=false;camera=null;update.run();}
}
