(function(){
  window.NULLSEC_CHRISTMAS_BG=true;
  document.body.classList.add('christmas-mode');
  var c=document.createElement('canvas');c.id='christmas-room-bg';c.setAttribute('aria-hidden','true');document.body.insertBefore(c,document.body.firstChild);
  var x=c.getContext('2d'),w=0,h=0,d=1,raf=0,last=0,start=performance.now(),snow=[];
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(n){var v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
  function resize(){w=innerWidth;h=innerHeight;d=Math.min(devicePixelRatio||1,1.5);c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';x.setTransform(d,0,0,d,0,0);snow=Array.from({length:110},(_,i)=>({a:rnd(i+1),b:rnd(i+201),r:1+rnd(i+301)*1.5,s:.3+rnd(i+401)}));if(!raf)raf=requestAnimationFrame(render);}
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
    var tw=Math.min(w*.39,h*.34),th=Math.min(h*.61,w*.88),cx=w*.835,base=h*.91,top=base-th;
    var elapsed=Math.max(0,(t-start)/1000),grow=reduced?1:Math.min(1,elapsed/6);
    /* Build once from the base upward. After reaching the star, keep the
       completed tree and rotate it continuously through full 360° turns. */
    var angle=m?elapsed*.48:0,spin=Math.cos(angle),side=Math.sin(angle);
    x.save();
    x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(cx,base,tw*.57,tw*.095,0,0,Math.PI*2);x.fill();
    var layers=52,around=54,depth=th*.23;
    function project(theta,radial,y){
      var px=Math.cos(theta)*radial, pz=Math.sin(theta)*radial;
      var rx=px*spin-pz*side, rz=px*side+pz*spin;
      var perspective=1+rz*.22;
      return {x:cx+rx*perspective,y:base-y*perspective,z:rz};
    }
    x.textAlign='center';x.textBaseline='middle';
    for(var iy=0;iy<layers;iy++){
      var fraction=iy/(layers-1),yy=fraction*th;
      if(yy>grow*th)continue;
      var radius=(.035+.47*fraction)*tw;
      for(var ia=0;ia<around;ia++){
        var theta=ia/around*Math.PI*2 + fraction*1.7;
        var wave=Math.sin(theta*7+fraction*24)*tw*.009;
        var p=project(theta,Math.max(2,radius+wave),yy);
        var seed=iy*97+ia*13, v=rnd(seed+9);
        var glyph=v>.91?'✦':v>.78?'*':v>.55?'0':'·';
        var size=Math.max(5,tw*.026)*(1+p.z*.12);
        x.font='bold '+size+'px monospace';
        x.fillStyle=v>.94?'#f6d991':v>.82?'#9be5b4':v>.64?'#48b879':'#1c7547';
        x.shadowColor=v>.9?'#ffd77c':'rgba(53,220,133,.55)';
        x.shadowBlur=v>.9?8:2;
        x.fillText(glyph,p.x,p.y);
      }
    }
    /* Red spiral garland is projected around the same rotating 3D cone. */
    x.beginPath();var first=true;
    for(var g=0;g<=260;g++){
      var q=g/260,yy=q*th*grow,theta=q*Math.PI*2*5.3;
      var radius=(.035+.47*q)*tw*1.035;
      var p=project(theta,radius,yy);
      if(first){x.moveTo(p.x,p.y);first=false;}else x.lineTo(p.x,p.y);
    }
    x.strokeStyle='#c52f3b';x.lineWidth=Math.max(2.6,tw*.012);x.lineCap='round';
    x.shadowColor='#ff4650';x.shadowBlur=9;x.stroke();x.shadowBlur=0;
    /* Warm ornaments travel with the tree as it turns. */
    for(var j=0;j<22;j++){
      var q=.12+j*.038,theta=q*Math.PI*2*5.3+((j%3)-1)*.16;
      var p=project(theta,(.035+.47*q)*tw*1.045,q*th);
      if(q>grow)continue;
      x.fillStyle=j%3?'#e5c47c':'#d94a50';x.shadowColor=x.fillStyle;x.shadowBlur=8;
      x.beginPath();x.arc(p.x,p.y,Math.max(2.8,tw*.014),0,Math.PI*2);x.fill();
    }
    x.shadowBlur=0;
    x.fillStyle='#65442b';x.fillRect(cx-tw*.065,base-th*.015,tw*.13,th*.085);
    if(grow>=1){
      x.fillStyle='#f8d889';x.shadowColor='#ffd66e';x.shadowBlur=18;
      x.font='bold '+Math.max(22,tw*.13)+'px serif';
      x.fillText('✦',cx,top-7);
    }
    x.restore();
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