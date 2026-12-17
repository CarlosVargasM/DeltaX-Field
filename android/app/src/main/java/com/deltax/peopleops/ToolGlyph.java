package com.deltax.peopleops;
import android.graphics.*;
import android.graphics.drawable.Drawable;
/** Consistent, font-independent stroke icons for the field controls. */
final class ToolGlyph extends Drawable {
    private final String kind;private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
    ToolGlyph(String kind){this.kind=kind;p.setColor(0xFFEAF2E5);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(1.75f);p.setStrokeCap(Paint.Cap.ROUND);p.setStrokeJoin(Paint.Join.ROUND);}
    private void line(Canvas c,float a,float b,float x,float y){c.drawLine(a,b,x,y,p);}
    private void path(Canvas c,float... points){Path d=new Path();d.moveTo(points[0],points[1]);for(int i=2;i<points.length;i+=2)d.lineTo(points[i],points[i+1]);c.drawPath(d,p);}
    @Override public void draw(Canvas c){Rect b=getBounds();int s=c.save();c.translate(b.left,b.top);c.scale(b.width()/24f,b.height()/24f);
        switch(kind){
            case "panama":{
                Paint flag=new Paint(Paint.ANTI_ALIAS_FLAG);flag.setStyle(Paint.Style.FILL);
                flag.setColor(0xFFFFFFFF);c.drawRect(2,4,22,20,flag);
                flag.setColor(0xFFDA121A);c.drawRect(12,4,22,12,flag);
                flag.setColor(0xFF072357);c.drawRect(2,12,12,20,flag);
                for(int i=0;i<2;i++){float cx=i==0?7:17,cy=i==0?8:16;flag.setColor(i==0?0xFF072357:0xFFDA121A);Path star=new Path();for(int k=0;k<10;k++){double ang=-Math.PI/2+k*Math.PI/5;float rad=k%2==0?2.8f:1.1f;float xx=cx+(float)Math.cos(ang)*rad,yy=cy+(float)Math.sin(ang)*rad;if(k==0)star.moveTo(xx,yy);else star.lineTo(xx,yy);}star.close();c.drawPath(star,flag);}
                break;
            }
            case "search":c.drawCircle(10,10,6,p);line(c,14.5f,14.5f,21,21);break;
            case "gps":c.drawCircle(12,12,7,p);c.drawCircle(12,12,2,p);line(c,12,2,12,5);line(c,12,19,12,22);line(c,2,12,5,12);line(c,19,12,22,12);break;
            case "mark":Path pin=new Path();pin.moveTo(12,22);pin.cubicTo(8,17,4,13,4,9);pin.cubicTo(4,-1,20,-1,20,9);pin.cubicTo(20,13,16,17,12,22);pin.close();c.drawPath(pin,p);c.drawCircle(12,9,2.5f,p);break;
            case "share":line(c,5,12,18,5);line(c,5,12,18,19);c.drawCircle(5,12,2.5f,p);c.drawCircle(19,4,2.5f,p);c.drawCircle(19,20,2.5f,p);break;
            case "chat":path(c,3,4,21,4,21,16,10,16,5,21,5,16,3,16,3,4);line(c,7,9,17,9);line(c,7,12,14,12);break;
            case "torch":path(c,7,3,17,3,17,7,14,11,14,21,10,21,10,11,7,7,7,3);line(c,7,7,17,7);line(c,12,14,12,17);break;
            case "world":c.drawCircle(12,12,9,p);c.drawOval(8,3,16,21,p);line(c,3,12,21,12);break;
            case "night":Path moon=new Path();moon.moveTo(15,3);moon.cubicTo(3,0,0,17,12,21);moon.cubicTo(18,23,22,17,21,13);moon.cubicTo(13,17,8,8,15,3);c.drawPath(moon,p);break;
            case "map":path(c,3,5,9,3,15,5,21,3,21,19,15,21,9,19,3,21,3,5);line(c,9,3,9,19);line(c,15,5,15,21);break;
            case "clear":path(c,4,6,20,6);path(c,9,6,9,3,15,3,15,6);path(c,6,6,7,21,17,21,18,6);line(c,10,10,10,17);line(c,14,10,14,17);break;
            case "treasure":path(c,3,10,3,20,21,20,21,10);path(c,3,10,6,5,18,5,21,10,3,10);path(c,10,10,10,15,14,15,14,10);break;
            case "sos":path(c,12,3,22,21,2,21,12,3);line(c,12,9,12,14);c.drawCircle(12,17,0.7f,p);break;
            case "plus":line(c,12,5,12,19);line(c,5,12,19,12);break;
            case "minus":line(c,5,12,19,12);break;
        }c.restoreToCount(s);
    }
    @Override public void setAlpha(int a){p.setAlpha(a);invalidateSelf();}
    @Override public void setColorFilter(ColorFilter f){p.setColorFilter(f);invalidateSelf();}
    @Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}
}
