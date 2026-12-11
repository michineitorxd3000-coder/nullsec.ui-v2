(function(){
  window.NULLSEC_CHRISTMAS_BG=true;
  document.body.classList.add('christmas-mode');
  var c=document.createElement('canvas');c.id='christmas-room-bg';c.setAttribute('aria-hidden','true');document.body.insertBefore(c,document.body.firstChild);
  var x=c.getContext('2d'),w=0,h=0,d=1,raf=0,last=0,start=performance.now(),snow=[];
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(n){var v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
  function resize(){w=innerWidth;h=innerHeight;d=Math.min(devicePixelRatio||1,1.5);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';x.setTransform(d,0,0,d,0,0);snow=Array.from({length:110},(_,i)=>({a:rnd(i+1),b:rnd(i+201),r:1+rnd(i+301)*1.5,s:.3+rnd(i+401)}));render(performance.now());}
  function rect(a,b,q,z,r,fill,stroke){x.beginPath();x.roundRect(a,b,q,z,r);x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=2;x.stroke();}}
  function pine(a,b,s){x.fillStyle='#142f2a';for(var k=0;k<4;k++){var yy=b-k*s*.19;x.beginPath();x.moveTo(a,yy-s*.34);x.lineTo(a-s*(.5-k*.08),yy+s*.13);x.lineTo(a+s*(.5-k*.08),yy+s*.13);x.fill();}}
  function outside(t,m){
    var a=w*.055,b=h*.09,q=w*.55,z=h*.52,g=x.createLinearGradient(0,b,0,b+z);g.addColorStop(0,'#101d32');g.addColorStop(.6,'#344c63');g.addColorStop(1,'#c5d3dc');x.fillStyle=g;x.fillRect(a,b,q,z);
    x.fillStyle='#172c3b';x.beginPath();x.moveTo(a,b+z*.7);for(var i=0;i<7;i++)x.lineTo(a+q*i/6,b+z*(.44+rnd(i+77)*.2));x.lineTo(a+q,b+z);x.lineTo(a,b+z);x.fill();
    for(var p=0;p<11;p++)pine(a+q*p/10,b+z*.88,z*(.18+rnd(p+31)*.1));
    x.save();x.beginPath();x.rect(a,b,q,z);x.clip();snow.forEach(function(s,i){var sy=b+((s.b+(m?t*.000025*s.s:0))%1)*z,sx=a+(s.a+(m?Math.sin(t*.0003+i)*.004:0))*q;x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(sx,sy,s.r,0,7);x.fill();});x.restore();
    x.strokeStyle='#493326';x.lineWidth=Math.max(7,w*.012);x.strokeRect(a,b,q,z);x.lineWidth=Math.max(5,w*.009);x.beginPath();x.moveTo(a+q/2,b);x.lineTo(a+q/2,b+z);x.moveTo(a,b+z*.53);x.lineTo(a+q,b+z*.53);x.stroke();
  }
  function tree(t,m){
    var tw=Math.min(w*.43,h*.37),th=Math.min(h*.64,w*.95),cx=w*.835,base=h*.91,top=base-th,elapsed=(t-start)/1000,grow=reduced?1:Math.min(1,elapsed/5),sway=m?Math.sin(t*.00042)*.014:0;
    x.save();x.translate(cx,base);x.rotate(sway);x.translate(-cx,-base);
    x.fillStyle='rgba(0,0,0,.32)';x.beginPath();x.ellipse(cx,base,tw*.58,tw*.1,0,0,7);x.fill();
    var step=Math.max(7,tw/34),rows=38;x.textAlign='center';x.textBaseline='middle';x.font='bold '+Math.max(7,step*.9)+'px monospace';
    for(var r=0;r<rows;r++){var yy=top+r/(rows-1)*th;if(yy<base-grow*th)continue;var half=tw*.49*r/(rows-1);for(var xx=-half;xx<=half;xx+=step){var seed=r*73+Math.round((xx+tw)*3),v=rnd(seed+17);x.fillStyle=v>.94?'#f5d58c':v>.82?'#72d49a':'rgba(36,143,79,.94)';x.shadowColor=v>.94?'#ffd77c':'rgba(34,190,104,.4)';x.shadowBlur=v>.94?5:1;x.fillText('01*+x'[Math.floor(rnd(seed+7)*5)],cx+xx,yy);}}
    x.shadowBlur=0;
    var visible=base-grow*th;x.beginPath();var first=true;for(var gy=base;gy>=Math.max(top,visible);gy-=2.3){var p=(base-gy)/th,half=tw*.49*p,gx=cx+Math.sin(p*Math.PI*6.2)*half*.84;if(first){x.moveTo(gx,gy);first=false;}else x.lineTo(gx,gy);}x.strokeStyle='#b72e35';x.lineWidth=Math.max(2.5,tw*.014);x.lineCap='round';x.shadowColor='#ff3c42';x.shadowBlur=8;x.stroke();x.shadowBlur=0;
    for(var j=0;j<14;j++){var p=.15+j*.06,yy=base-p*th;if(yy<visible)continue;var ox=cx+(j%2?1:-1)*tw*.49*p*.55;x.fillStyle=j%3?'#c73b40':'#e6c47d';x.shadowColor=x.fillStyle;x.shadowBlur=7;x.beginPath();x.arc(ox,yy,Math.max(2.5,tw*.014),0,7);x.fill();}
    x.shadowBlur=0;x.fillStyle='#65442b';x.fillRect(cx-tw*.07,base-th*.015,tw*.14,th*.085);if(grow>.99){x.fillStyle='#f8d889';x.shadowColor='#ffd66e';x.shadowBlur=16;x.font='bold '+Math.max(22,tw*.13)+'px serif';x.fillText('✦',cx,top-5);}x.restore();
  }
  function render(t){
    var cfg=window.sysConfig||{},motion=!reduced&&!cfg.optBg&&cfg.interactiveBg!==false;
    x.clearRect(0,0,w,h);var bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#393633');bg.addColorStop(.55,'#282d2e');bg.addColorStop(1,'#171d21');x.fillStyle=bg;x.fillRect(0,0,w,h);
    x.fillStyle='rgba(224,190,148,.08)';x.fillRect(0,0,w,h*.07);x.strokeStyle='rgba(224,196,160,.2)';x.lineWidth=3;x.beginPath();x.moveTo(0,h*.075);x.lineTo(w,h*.075);x.stroke();
    for(var p=0;p<5;p++){x.strokeStyle='rgba(230,210,180,.08)';x.strokeRect(w*(.02+p*.19),h*.1,w*.16,h*.48);}
    outside(t,motion);
    var fx=w*.075,fy=h*.64,fw=Math.min(w*.23,190),fh=h*.18;rect(fx-10,fy-12,fw+20,fh+20,3,'#51483f','#806d5b');rect(fx,fy,fw,fh,2,'#141819','#211b18');var fire=x.createRadialGradient(fx+fw/2,fy+fh*.7,2,fx+fw/2,fy+fh*.7,fw*.65);fire.addColorStop(0,'rgba(255,125,42,.38)');fire.addColorStop(1,'rgba(255,125,42,0)');x.fillStyle=fire;x.fillRect(fx-fw*.3,fy-fh*.2,fw*1.6,fh*1.5);for(var f=0;f<4;f++){x.fillStyle=f%2?'#ffb347':'#ff6b32';x.beginPath();x.moveTo(fx+fw*(.32+f*.1),fy+fh*.86);x.quadraticCurveTo(fx+fw*(.2+f*.1),fy+fh*.25,fx+fw*(.38+f*.1),fy+fh*.18);x.quadraticCurveTo(fx+fw*(.55+f*.1),fy+fh*.6,fx+fw*(.32+f*.1),fy+fh*.86);x.fill();}
    var floor=h*.76,fg=x.createLinearGradient(0,floor,0,h);fg.addColorStop(0,'#594536');fg.addColorStop(1,'#201d1c');x.fillStyle=fg;x.fillRect(0,floor,w,h-floor);x.strokeStyle='rgba(225,185,135,.16)';x.lineWidth=1;for(var b=0;b<9;b++){var yy=floor+(h-floor)*b/9;x.beginPath();x.moveTo(0,yy);x.lineTo(w,yy);x.stroke();}
    var sx=w*.28,sy=h*.79,sw=w*.34,sh=h*.14;rect(sx,sy,sw,sh,14,'#33444a','#52636a');rect(sx-sw*.07,sy+sh*.18,sw*.15,sh*.75,10,'#26373d','#52636a');rect(sx+sw*.91,sy+sh*.18,sw*.15,sh*.75,10,'#26373d','#52636a');rect(sx+sw*.08,sy+sh*.12,sw*.38,sh*.58,9,'#52636a','#6c7c7d');rect(sx+sw*.51,sy+sh*.12,sw*.38,sh*.58,9,'#455b61','#6c7c7d');
    tree(t,motion);
    x.fillStyle='rgba(27,48,48,.45)';x.beginPath();x.ellipse(w*.48,h*.965,w*.32,h*.045,0,0,7);x.fill();
    if(motion){raf=requestAnimationFrame(render);}else{raf=0;}
  }
  document.addEventListener('visibilitychange',function(){if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else if(!raf)raf=requestAnimationFrame(render);});
  addEventListener('resize',resize,{passive:true});resize();if(!reduced)raf=requestAnimationFrame(render);
  window.NullsecChristmasRoom={redraw:function(){if(!raf)raf=requestAnimationFrame(render);}};
})();