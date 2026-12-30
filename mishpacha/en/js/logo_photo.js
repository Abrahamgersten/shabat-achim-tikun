/* English build of ../../js/logo_photo.js (en_build/build.py). Do not edit: change the Hebrew file or en_build/strings, and rebuild. */
/* נוצר על ידי produce/build_logo_photo_site.py מתוך logo_photo_sheet.py. לא לערוך ביד.
   24 לוגואים מתמונות אמיתיות (Unsplash License / נחלת הכלל). FamilyPhoto.ready() ואז FamilyPhoto.render([first, last], n) */
(function () {
'use strict';
const M=500,TAU=Math.PI*2,I={};
let x;
const F={suez:['Suez One',400],bell:['Bellefair',400],noto:['Noto Serif Hebrew',900],frank:['Frank Ruhl Libre',500],david:['David Libre',700],hand:['Gveret Levin',400]};
function font(f,s){x.font=F[f][1]+' '+s+'px "'+F[f][0]+'"';}
function txt(t,f,cy,maxW,max,fill,o){o=o||{};let s=max;for(;s>30;s-=2){font(f,s);if(x.measureText(t).width<=maxW)break;}
  if(o.sh){x.shadowColor=o.sh;x.shadowBlur=o.b||14;x.shadowOffsetY=o.dy==null?6:o.dy;}
  if(o.line){x.strokeStyle=o.line;x.lineWidth=o.lw||12;x.strokeText(t,o.cx||M,cy);x.shadowColor='transparent';}
  x.fillStyle=fill;x.fillText(t,o.cx||M,cy);x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;return s;}
function pat(k,sc){const p=x.createPattern(I[k],'repeat');p.setTransform(new DOMMatrix().scale(sc||Math.max(1000/I[k].width,1000/I[k].height)));return p;}
const gold=()=>pat('gold');
function cover(k,X,Y,W,H,fx,fy,z){const i=I[k],s=Math.max(W/i.width,H/i.height)*(z||1);x.drawImage(i,X+(W-i.width*s)*(fx==null?.5:fx),Y+(H-i.height*s)*(fy==null?.5:fy),i.width*s,i.height*s);}
function put(k,cx,cy,W,flip,rot){const i=I[k],H=W*i.height/i.width;x.save();x.translate(cx,cy);x.rotate(rot||0);if(flip)x.scale(-1,1);x.drawImage(i,-W/2,-H/2,W,H);x.restore();}
const P={
 circ:r=>()=>{x.beginPath();x.arc(M,M,r,0,TAU);},
 circAt:(cy,r)=>()=>{x.beginPath();x.arc(M,cy,r,0,TAU);},
 arch:(d)=>()=>{x.beginPath();x.moveTo(140+d,965-d);x.lineTo(140+d,400);x.bezierCurveTo(140+d,180+d,350,45+d,M,30+d);x.bezierCurveTo(650,45+d,860-d,180+d,860-d,400);x.lineTo(860-d,965-d);x.closePath();},
 oval:(rx,ry)=>()=>{x.beginPath();x.ellipse(M,M,rx,ry,0,0,TAU);},
 oct:r=>()=>{x.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16;x[i?'lineTo':'moveTo'](M+r*Math.cos(a),M+r*Math.sin(a));}x.closePath();},
 rect:(X,Y,W,H)=>()=>{x.beginPath();x.rect(X,Y,W,H);},
 shield:d=>()=>{x.beginPath();x.moveTo(150+d,150+d);x.quadraticCurveTo(M,80+d,850-d,150+d);x.bezierCurveTo(870-d,590,710,815-d,M,965-d);x.bezierCurveTo(290,815-d,130+d,590,150+d,150+d);x.closePath();}
};
function inside(path,fn){x.save();path();x.clip();fn();x.restore();}
function edge(path,w,fill){path();x.strokeStyle=fill||gold();x.lineWidth=w;x.stroke();}
function drop(path){x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=28;x.shadowOffsetY=12;path();x.fillStyle='#222';x.fill();x.restore();}
function shade(a,b,y0,y1){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,y0,1000,y1-y0);}
function ribbon(t,y,c){x.save();x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=20;x.shadowOffsetY=10;x.fillStyle=c;
  x.beginPath();x.moveTo(40,y-55);x.lineTo(960,y-55);x.lineTo(915,y+10);x.lineTo(960,y+80);x.lineTo(40,y+80);x.lineTo(85,y+10);x.closePath();x.fill();x.restore();
  edge(P.rect(75,y-38,850,101),5);txt(t,'suez',y+13,780,100,'#fff',{sh:'rgba(0,0,0,.4)',b:6,dy:3});}
function photoMedal(k,o,fam,name,rib){const c=P.circAt(440,415);drop(c);inside(c,()=>{cover(k,85,25,830,830,o.fx,o.fy,o.z);shade('rgba(0,0,0,.5)','rgba(0,0,0,0)',25,330);});
  edge(c,26);edge(P.circAt(440,385),4);txt(fam,'bell',185,500,125,'#fff',{sh:'rgba(0,0,0,.8)'});ribbon(name,835,rib);}
function velvet(path,k,tint){drop(path);inside(path,()=>{cover(k,0,0,1000,1000);if(tint){x.fillStyle=tint;x.fillRect(0,0,1000,1000);}
  const g=x.createRadialGradient(M,430,60,M,500,620);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,1000,1000);});}
function diamond(cx,cy,r){x.fillStyle=gold();x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.fill();}
function rule(y,half){x.fillStyle=gold();x.fillRect(M-half,y-2,half-28,4);x.fillRect(M+28,y-2,half-28,4);diamond(M,y,13);}
const G=(t,f,y,w,m,o)=>txt(t,f,y,w,m,gold(),o||{sh:'rgba(0,0,0,.7)'});
const D=[
 (a,b)=>photoMedal('jer',{fx:.42,fy:.4},a,b,'#5d1f33'),
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{cover('candles',30,0,940,940,.55,.3,1.05);shade('rgba(2,4,14,0)','rgba(2,4,14,.9)',480,790);x.fillStyle='rgba(2,4,14,.9)';x.fillRect(0,789,1000,220);});edge(c,18);edge(P.circ(440),3);
   txt(a,'bell',625,480,100,'#fbe9bd',{sh:'#000'});G(b,'noto',765,700,200);},
 (a,b)=>{const c=P.circ(375);inside(c,()=>{x.fillStyle='#fffaf3';x.fillRect(0,0,1000,1000);});edge(c,6);
   put('bouquet',190,745,400,false,-.35);put('bouquet',815,255,340,true,2.9);
   txt(a,'bell',385,420,110,'#7a5324');txt(b,'hand',545,560,240,'#7c1746',{line:'#fffaf3',lw:14});},
 (a,b)=>photoMedal('olive',{fx:.42,fy:.45,z:1.05},a,b,'#1d4a34'),
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{x.fillStyle='#fff';x.fillRect(0,0,1000,1000);cover('pom',0,0,1000,1000,.5,.5,1.06);});edge(c,18);txt(a,'bell',450,400,115,'#ffffff',{sh:'rgba(40,0,0,.9)'});txt(b,'noto',600,540,200,'#ffffff',{sh:'rgba(40,0,0,.95)',b:18});},
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{x.fillStyle='#262729';x.fillRect(0,0,1000,1000);cover('challah',0,380,1000,640,.5,.5,1);shade('#262729','rgba(38,39,41,0)',378,560);});edge(c,20);
   txt(a,'bell',190,460,105,'#f6e3b4');G(b,'noto',335,700,200);},
 (a,b)=>{const c=P.arch(0);drop(c);inside(c,()=>{cover('jer2',0,0,1000,1000,.78,.5,1.05);shade('rgba(20,16,40,0)','rgba(20,16,40,.88)',560,830);x.fillStyle='rgba(20,16,40,.88)';x.fillRect(0,829,1000,200);});edge(c,24);edge(P.arch(30),4);
   txt(a,'bell',745,480,90,'#fff',{sh:'#000'});G(b,'suez',862,620,150);},
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{cover('dusk',0,0,1000,1000,.62,.5,1.02);x.fillStyle='rgba(6,10,30,.82)';x.fillRect(0,720,1000,300);});edge(c,18);
   txt(a,'bell',190,430,110,'#fff',{sh:'#000'});G(b,'noto',820,640,160);},
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{x.fillStyle='#030303';x.fillRect(0,0,1000,1000);cover('pomdark',0,200,1000,850,.5,.55,1.12);shade('#030303','rgba(3,3,3,0)',200,480);});edge(c,18);edge(P.circ(445),3);
   txt(a,'bell',165,400,90,'#f4dfae');G(b,'noto',300,660,185);},
 (a,b)=>{const c=P.circ(470);drop(c);inside(c,()=>{x.fillStyle='#dedcda';x.fillRect(0,0,1000,1000);cover('peony',0,0,1000,760,.55,.5,1);shade('rgba(250,247,244,0)','#faf7f4',560,700);x.fillStyle='#faf7f4';x.fillRect(0,699,1000,320);});edge(c,18);
   txt(a,'bell',715,420,82,'#8b5a2b');txt(b,'hand',835,600,180,'#8d1d4f');},
 (a,b)=>{put('rose',500,335,470);txt(a,'bell',690,460,100,'#7a5a2a');txt(b,'david',825,880,200,'#24452f');rule(935,260);},
 (a,b)=>{const c=P.circ(330);inside(c,()=>{cover('marble',0,0,1000,1000,0,.6,1.3);});edge(c,8);
   put('bouquet',500,190,290);txt(a,'bell',470,400,90,'#7a5a2a');txt(b,'david',590,540,170,'#4a1d33');rule(690,170);ribbon(a+' '+b,870,'#7a2a4a');},
 /* ---- היוקרתיים ---- */
 (a,b)=>{const c=P.circ(485);velvet(c,'black');edge(c,14);edge(P.circ(462),3);put('laurel',500,500,800);txt(a,'frank',420,380,88,'#f3e3b5');G(b,'noto',560,520,180);rule(690,120);},
 (a,b)=>{put('laurel',500,495,960);txt(a,'frank',400,440,105,'#3b3020');txt(b,'david',560,500,215,'#17130b');rule(700,190);},
 (a,b)=>{const c=P.oval(400,485);velvet(c,'wine');edge(c,22);edge(P.oval(370,455),4);edge(P.oval(355,440),2);
   G(b.charAt(0),'frank',340,400,330);rule(540,170);txt(a,'bell',625,400,90,'#f6dfae',{sh:'#000'});G(b,'noto',745,560,150);},
 (a,b)=>{const c=P.oct(495);velvet(c,'navy');edge(c,18);edge(P.oct(455),4);edge(P.oct(435),2);
   put('laurel',500,315,330);G(b.charAt(0),'david',318,200,170);G(b,'noto',662,660,210);rule(758,190);txt(a,'frank',548,360,80,'#e8d29a');},
 (a,b)=>{const c=P.arch(0);velvet(c,'teal');edge(c,22);edge(P.arch(34),4);edge(P.arch(52),2);
   put('laurel',500,335,400);txt(a,'frank',335,240,70,'#f3e3b5',{sh:'#000'});G(b,'noto',690,600,200);rule(820,180);},
 (a,b)=>{const c=P.circ(480);drop(c);inside(c,()=>{cover('marble',0,0,1000,1000,0,.6,1.9);});edge(c,34);edge(P.circ(430),5);
   txt(a,'bell',330,460,95,'#6d5426');txt(b,'david',490,720,230,'#2c2418');rule(635,190);diamond(500,205,22);diamond(500,780,22);},
 (a,b)=>{const scallop=()=>{x.beginPath();for(let i=0;i<=360;i++){const t=i/360*TAU,r=462+Math.abs(Math.sin(t*18))*30;x[i?'lineTo':'moveTo'](M+r*Math.cos(t),M+r*Math.sin(t));}x.closePath();};
   drop(scallop);inside(scallop,()=>cover('leaf',0,0,1000,1000,.3,.2,1.1));edge(P.circ(400),8,'#4a3408');edge(P.circ(380),2,'#4a3408');
   const e={sh:'rgba(255,244,200,.85)',b:1,dy:4};txt(a,'frank',350,440,100,'#2e1f02',e);txt(b,'noto',525,660,220,'#2e1f02',e);x.fillStyle='#3d2a05';x.fillRect(330,660,340,5);},
 (a,b)=>{const r=P.rect(40,110,920,780);velvet(r,'black');edge(P.rect(70,140,860,720),8);edge(P.rect(90,160,820,680),2);
   [[90,160],[910,160],[90,840],[910,840]].forEach(q=>diamond(q[0],q[1],30));
   x.strokeStyle=gold();x.lineWidth=4;for(let i=-6;i<=6;i++){x.beginPath();x.moveTo(500,330);x.lineTo(500+i*30,215+Math.abs(i)*7);x.stroke();}
   G(b,'bell',585,720,250);rule(700,240);txt(a,'frank',445,400,84,'#efdcaa');},
 (a,b)=>{put('laurel',500,250,390);txt(a,'frank',258,200,70,'#5a4518');
   txt(b,'noto',615,920,300,gold(),{line:'#3a2a06',lw:9,sh:'rgba(0,0,0,.35)',b:16,dy:10});rule(810,300);},
 (a,b)=>{const c=P.shield(0);velvet(c,'wine','rgba(30,0,12,.35)');edge(c,24);edge(P.shield(34),4);
   x.fillStyle=gold();x.beginPath();[[395,340],[370,215],[440,270],[500,185],[560,270],[630,215],[605,340]].forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.fill();x.fillRect(395,352,210,20);
   [[370,215],[500,185],[630,215]].forEach(q=>{x.beginPath();x.arc(q[0],q[1],17,0,TAU);x.fill();});
   txt(a,'bell',455,430,95,'#f6dfae',{sh:'#000'});G(b,'noto',600,590,200);rule(725,150);},
 (a,b)=>{const f=P.rect(130,40,740,920);drop(f);inside(f,()=>{x.fillStyle='#fbf7ee';x.fillRect(0,0,1000,1000);});edge(P.rect(155,65,690,870),12);edge(P.rect(178,88,644,824),3);
   put('rose',500,385,400);txt(a,'bell',705,430,80,'#7a5a2a');txt(b,'david',820,590,160,'#2f2416');},
 (a,b)=>{const c=P.circ(485);velvet(c,'teal','rgba(0,40,20,.55)');edge(c,16);edge(P.circ(455),3);
   put('laurel',500,500,880);G(b.charAt(0),'bell',330,240,250);txt(a,'frank',505,360,80,'#f3e3b5');G(b,'david',640,470,170);}
];
const KEYS=["jer", "jer2", "candles", "challah", "gold", "leaf", "marble", "teal", "wine", "black", "navy", "pom", "pomdark", "olive", "dusk", "peony", "bouquet", "rose", "laurel"];
let loading=null;
function load(k){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>{I[k]=i;res();};i.onerror=()=>rej(new Error('logo image '+k));i.src='../assets/logo/'+k+'.webp';});}
function ready(){
  if(!loading)loading=Promise.all(KEYS.map(load).concat(Object.values(F).map(f=>document.fonts.load(f[1]+' 60px "'+f[0]+'"','AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz')))).catch(e=>{loading=null;throw e;});
  return loading;
}
function render(parts,n){const c=document.createElement('canvas');c.width=c.height=1000;x=c.getContext('2d');
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.direction='ltr';D[n](parts[0],parts[1]);return c;}
window.FamilyPhoto={count:D.length,ready:ready,render:render};
})();
