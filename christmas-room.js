(function(){
  "use strict";
  /* Browser port of the supplied Christmas point-cloud animation.
     Geometry, palette, build timings, camera, glyphs, snow and rotation
     retain the values and behavior of the original Python source. */
  window.NULLSEC_CHRISTMAS_BG=true;
  document.body.classList.add("christmas-mode");
  var canvas=document.createElement("canvas");
  canvas.id="christmas-room-bg";
  canvas.setAttribute("aria-hidden","true");
  document.body.insertBefore(canvas,document.body.firstChild);
  var ctx=canvas.getContext("2d",{alpha:false});
  var W=805,H=805,CW=5,CH=7,COLS=161,ROWS=115,FOCAL=2250*805/900;
  var TREE_H=2.5,TREE_R=1.15,BASE_Y=-1.2,TIERS=5,CAM_DIST=9,TILT=.22;
  var GOLD=[255,205,70],RED=[230,45,50];
  var BAUBLES=[RED,GOLD,[70,130,255],[255,125,190],[255,150,40],[170,90,230]];
  var GIFTS=[
    [200,1.20,[.55,.42,.50],25,[150,100,210],GOLD,0],
    [250,1.05,[.42,.55,.42],-15,[60,170,90],RED,.25],
    [320,1.30,[.60,.40,.50],40,RED,GOLD,.50],
    [10,1.20,[.45,.35,.45],10,[60,100,230],RED,.75],
    [80,1.25,[.50,.45,.50],-30,[235,120,40],GOLD,1],
    [140,1.10,[.38,.30,.38],20,RED,GOLD,1.25]
  ];
  var seed=7;
  function random(){seed|=0;seed=seed+0x6D2B79F5|0;var q=Math.imul(seed^seed>>>15,1|seed);q=q+Math.imul(q^q>>>7,61|q)^q;return ((q^q>>>14)>>>0)/4294967296;}
  function normal(){var u=Math.max(1e-12,random()),v=random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
  function treeRadius(h){var frac=(h*TIERS)%1;return TREE_R*(1-h)*(.62+.38*(1-frac));}
  function rotY(x,y,z,a){var c=Math.cos(a),s=Math.sin(a);return [x*c+z*s,y,-x*s+z*c];}
  function Cloud(){this.p=[];this.c=[];this.t=[];}
  Cloud.prototype.add=function(points,color,t0){
    for(var i=0;i<points.length;i++){
      var p=points[i],col=Array.isArray(color[0])?color[i]:color,tt=Array.isArray(t0)?t0[i]:t0;
      this.p.push(p[0],p[1],p[2]);this.c.push(col[0],col[1],col[2]);this.t.push(tt);
    }
  };
  Cloud.prototype.finish=function(){this.pos=new Float32Array(this.p);this.col=new Float32Array(this.c);this.t0=new Float32Array(this.t);this.p=this.c=this.t=null;return this;};
  function sphere(center,radius,n){var out=[];for(var i=0;i<n;i++){var x=normal(),y=normal(),z=normal(),d=Math.sqrt(x*x+y*y+z*z)||1;out.push([center[0]+x/d*radius,center[1]+y/d*radius,center[2]+z/d*radius]);}return out;}
  function boxSurface(size,n){
    var [sx,sy,sz]=size,areas=[sy*sz,sy*sz,sx*sz,sx*sz,sx*sy,sx*sy],sum=areas.reduce((a,b)=>a+b,0),out=[],norm=[];
    for(var i=0;i<n;i++){
      var pick=random()*sum,face=0;while(face<5&&(pick-=areas[face])>0)face++;
      var p=[(random()-.5)*sx,(random()-.5)*sy,(random()-.5)*sz],axis=Math.floor(face/2),sign=face%2?1:-1;
      p[axis]=sign*size[axis]/2;var nm=[0,0,0];nm[axis]=sign;out.push(p);norm.push(nm);
    }return [out,norm];
  }
  function buildScene(){
    seed=7;var cloud=new Cloud(),n,i,a,r,h,k,pts,shade,colors,times;
    n=34000;pts=[];colors=[];times=[];
    for(i=0;i<n;i++){r=1.8*Math.sqrt(random());a=random()*Math.PI*2;pts.push([r*Math.cos(a),BASE_Y-.02,r*Math.sin(a)]);shade=190+random()*60;colors.push([shade*.85,shade*.93,shade]);times.push(r*.35);}
    cloud.add(pts,colors,times);
    n=120;pts=[];a=0;for(i=0;i<n;i++){a=random()*Math.PI*2;pts.push([.13*Math.cos(a),BASE_Y+random()*.3,.13*Math.sin(a)]);}cloud.add(pts,[110,70,40],.2);
    n=22000;pts=[];colors=[];times=[];
    for(i=0;i<n;i++){h=Math.pow(random(),.85);a=random()*Math.PI*2;r=treeRadius(h)*(1-Math.pow(random(),3)*.85);pts.push([r*Math.cos(a),BASE_Y+h*TREE_H,r*Math.sin(a)]);k=random();colors.push([15+35*k,105+125*k,25+40*k]);times.push(.4+h*2.8+random()*.25);}
    cloud.add(pts,colors,times);
    n=3500;var garland=Array.from({length:n},()=>.07+random()*.83).sort((a,b)=>a-b);pts=[];colors=[];times=[];
    for(i=0;i<n;i++){h=garland[i];a=h*5.5*2*Math.PI;r=treeRadius(h)*1.04;pts.push([r*Math.cos(a),BASE_Y+h*TREE_H+(random()-.5)*.04,r*Math.sin(a)]);var f=.8+random()*.3;colors.push([RED[0]*f,RED[1]*f,RED[2]*f]);times.push(3.4+(h-.07)*2.2);}
    cloud.add(pts,colors,times);
    for(i=0;i<20;i++){h=.08+random()*.77;a=random()*Math.PI*2;r=treeRadius(h)*.97;cloud.add(sphere([r*Math.cos(a),BASE_Y+h*TREE_H-.03,r*Math.sin(a)],.1,260),BAUBLES[i%BAUBLES.length],4.6+i*.12);}
    n=800;var star=[],cy=BASE_Y+TREE_H+.13;
    while(star.length<n){var xx=random()*2-1,yy=random()*2-1,ang=Math.atan2(yy,xx),rad=Math.hypot(xx,yy),dd=Math.abs((ang-Math.PI/2+Math.PI/5)%(2*Math.PI/5)-Math.PI/5);if(rad<=1+( .42-1)*dd/(Math.PI/5))star.push([xx*.19,cy+yy*.19,(random()-.5)*.08]);}
    cloud.add(star,[255,215,80],4.2);
    GIFTS.forEach(function(gift){
      var deg=gift[0],dist=gift[1],size=gift[2],yaw=gift[3],color=gift[4],rib=gift[5],delay=gift[6],sx=size[0],sy=size[1],sz=size[2],ang=Math.PI*deg/180,yawRad=Math.PI*yaw/180;
      var base=[dist*Math.cos(ang),BASE_Y+sy/2,dist*Math.sin(ang)],box=boxSurface(size,3200),bp=box[0],bn=box[1],out=[],cols=[],ts=[],width=.06*(sx+sz);
      for(var j=0;j<bp.length;j++){var p=bp[j],nm=bn[j],isRib=((Math.abs(p[0])<width&&nm[0]===0)||(Math.abs(p[2])<width&&nm[2]===0)),rp=rotY(p[0],p[1],p[2],yawRad),f=.85+random()*.25;out.push([rp[0]+base[0],rp[1]+base[1],rp[2]+base[2]]);var cc=isRib?rib:color;cols.push([cc[0]*f,cc[1]*f,cc[2]*f]);ts.push(5.4+delay+(p[1]/sy+.5)*.4+(isRib?.35:0));}
      cloud.add(out,cols,ts);
      [-1,1].forEach(function(sgn){var bow=sphere([sgn*.07,sy/2+.03,0],.055,40).map(function(p){var rp=rotY(p[0],p[1],p[2],yawRad);return [rp[0]+base[0],rp[1]+base[1],rp[2]+base[2]];});cloud.add(bow,rib,6.6+delay);});
    });
    return cloud.finish();
  }
  var scene=buildScene(),NSNOW=380,snow=[],fall=[],phase=[];
  for(var si=0;si<NSNOW;si++){snow.push([random()*6-3,BASE_Y+random()*(2.4-BASE_Y),random()*6-3]);fall.push(.25+random()*.45);phase.push(random()*6.28);}
  var glyphRows={
    "0":[".###.","#...#","#..##","#.#.#","##..#","#...#",".###."],
    "1":["..#..",".##..","..#..","..#..","..#..","..#..",".###."],
    "#":[".#.#.",".#.#.","#####",".#.#.","#####",".#.#.",".#.#."],
    "$":["..#..",".####","#.#..",".###.","..#.#","####.","..#.."],
    "%":["##..#","##..#","...#.","..#..",".#...","#..##","#..##"],
    "&":[".##..","#..#.","#.#..",".#...","#.#.#","#..#.",".##.#"],
    "*":[".....","#.#.#",".###.","#####",".###.","#.#.#","....."],
    "+":[".....","..#..","..#..","#####","..#..","..#..","....."],
    "=":[".....",".....","#####",".....","#####",".....","....."],
    "@":[".###.","#...#","#.###","#.#.#","#.###","#....",".###."]
  };
  var glyphs="01#$%&*+=@",glyphsMask=Array.from(glyphs,function(ch){return glyphRows[ch].join("").split("").map(v=>v==="#");});
  var image=null,imageCtx=null,lastFrame=0,elapsed=0,angle=0,paused=false,lastTime=performance.now(),running=false;
  function resize(){
    var d=Math.min(window.devicePixelRatio||1,1.5);W=Math.max(1,Math.round(innerWidth*d));H=Math.max(1,Math.round(innerHeight*d));
    canvas.width=W;canvas.height=H;canvas.style.width="100vw";canvas.style.height="100vh";
    COLS=Math.floor(W/CW);ROWS=Math.floor(H/CH);FOCAL=2250*H/900;
    var off=document.createElement("canvas");off.width=COLS*CW;off.height=ROWS*CH;imageCtx=off.getContext("2d",{alpha:false});image=imageCtx.createImageData(off.width,off.height);canvas._off=off;
  }
  function project(px,py,pz,rot){
    var c=Math.cos(rot),s=Math.sin(rot),rx=px*c+pz*s,rz=-px*s+pz*c,cc=Math.cos(TILT),ss=Math.sin(TILT),yy=py*cc-rz*ss,zz=py*ss+rz*cc,k=FOCAL/(CAM_DIST-zz);
    return [W/2+rx*k,H/2-yy*k,zz];
  }
  function render(t){
    var cells=COLS*ROWS,depth=new Float32Array(cells);depth.fill(-1e9);
    var ids=new Int32Array(cells);ids.fill(-1);var cr=new Uint8Array(cells*3),p=scene.pos,col=scene.col,tt=scene.t0;
    for(var i=0,n=tt.length;i<n;i++){
      if(tt[i]>t)continue;
      var q=i*3,v=project(p[q],p[q+1],p[q+2],angle),cx=Math.floor(v[0]/CW),cy=Math.floor(v[1]/CH);
      if(cx<0||cx>=COLS||cy<0||cy>=ROWS)continue;
      var cell=cy*COLS+cx,z=v[2];if(z<=depth[cell])continue;depth[cell]=z;ids[cell]=i;
      var shade=Math.max(.45,Math.min(1,.45+.55*(z+2.2)/4.4));
      cr[cell*3]=Math.min(255,col[q]*shade)|0;cr[cell*3+1]=Math.min(255,col[q+1]*shade)|0;cr[cell*3+2]=Math.min(255,col[q+2]*shade)|0;
    }
    var data=image.data,ow=COLS*CW,oh=ROWS*CH;
    for(var cy2=0;cy2<ROWS;cy2++)for(var cx2=0;cx2<COLS;cx2++){
      var cell2=cy2*COLS+cx2,id=ids[cell2],rr=cr[cell2*3],gg=cr[cell2*3+1],bb=cr[cell2*3+2],glyph=id<0?-1:id%10;
      for(var gy=0;gy<CH;gy++)for(var gx=0;gx<CW;gx++){
        var on=glyph>=0&&glyphsMask[glyph][gy*CW+gx],mul=on?256:97,ix=((cy2*CH+gy)*ow+(cx2*CW+gx))*4;
        data[ix]=(rr*mul)>>8;data[ix+1]=(gg*mul)>>8;data[ix+2]=(bb*mul)>>8;data[ix+3]=255;
      }
    }
    for(var sidx=0;sidx<NSNOW;sidx++){
      var sp=snow[sidx],sv=project(sp[0],sp[1],sp[2],angle),sx=sv[0]|0,sy=sv[1]|0,vv=(255*Math.max(.5,Math.min(1,.5+.5*(sv[2]+2.2)/4.4)))|0;
      for(var dx=0;dx<2;dx++)for(var dy=0;dy<2;dy++){var ax=sx+dx,ay=sy+dy;if(ax>=0&&ax<W&&ay>=0&&ay<H){var ox=Math.floor(ax/d),oy=Math.floor(ay/d);if(ox<ow&&oy<oh){var ix=(oy*ow+ox)*4;data[ix]=data[ix+1]=data[ix+2]=vv;}}}
    }
    imageCtx.putImageData(image,0,0);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas._off,0,0,canvas.width,canvas.height);
  }
  function frame(now){
    if(!running)return;
    var dt=Math.min(.1,(now-lastTime)/1000);lastTime=now;
    if(!paused){elapsed+=dt;angle+=dt*.5;
      for(var i=0;i<NSNOW;i++){snow[i][1]-=fall[i]*dt;snow[i][0]+=Math.sin(elapsed*1.3+phase[i])*.15*dt;if(snow[i][1]<BASE_Y){snow[i][1]=2.4;snow[i][0]=random()*6-3;}}
    }
    render(elapsed);
    var delay=Math.max(0,1000/30-(performance.now()-now));lastFrame=setTimeout(function(){requestAnimationFrame(frame);},delay);
  }
  function start(){if(running)return;running=true;lastTime=performance.now();requestAnimationFrame(frame);}
  function key(e){
    if(e.code==="Space"){e.preventDefault();paused=!paused;}
    else if(e.key&&e.key.toLowerCase()==="r"){elapsed=0;}
    else if(e.key==="Escape"){paused=true;}
  }
  window.addEventListener("keydown",key);
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",function(){if(document.hidden){running=false;clearTimeout(lastFrame);}else{running=true;lastTime=performance.now();requestAnimationFrame(frame);}});
  resize();start();
  window.NullsecChristmasRoom={pause:function(){paused=true;},resume:function(){paused=false;},replay:function(){elapsed=0;}};
})();