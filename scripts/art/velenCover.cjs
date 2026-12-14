/**
 * The drowned gate  ·  Затопленная цитадель Велена
 * Title plate, seen at water level from the lip of the salt grotto.
 * No game text, no pasted scenery or photographic material. Everything from
 * the broken ribs to the tiny braid is drawn below, in a 1600 × 1000 field.
 * Print from the project root: node scripts/art/velenCover.cjs
 * Optional PLATE_DIR and PLATE_PROOF redirect the WebP and print a small PNG.
 */
const {join}=require('node:path');
const {createCanvas}=require('@napi-rs/canvas');
process.env.PLATE_DIR ||= join(__dirname,'../../public/images');
const z=1.2, samples=2; // 3840 × 2400 work surface, 1920 × 1200 plate.
const {c,P,S,L,E,B,G,R,group,clip,brush,hatch,wash,r,pick,finish}=
  require('./ink.cjs')(0x636f7665,samples,z*1600,z*1000);
const {abs,PI,atan2,cos,sin,hypot,min,max}=Math;
const ink='#070f1c', dark='#0a1522', sea='#233e4e', slate='#445d66', cold='#92acb2',
  chalk='#d3dbd5', frost='#cedbca', blue='#132638', bronze='#9c7550', sun='#f7d8a1';
const strut=(x,w)=>G(x,0,x+w,2,'#142335','#607581','#314759','#1a2b3f','#102032','#071722','#34505d');
const bronzeAge=(x,w)=>G(x,0,x+w,0,'#1b2731','#7f6a4d','#d5a469','#514232','#1d2027','#485349');
const line=(x,y,s)=>'M'+x+' '+y+s;
const dot=(x,y,u,col,st,w)=>E(x,y,u,u,col,st,w);
function tooth(path,box,n=410,dx=.7,dy=21,t=1){
  hatch(path,box,n,'#05112064',dx,dy,t);
  hatch(path,box,n*.7,'#c0d0cc38',dx,dy,t*.9);
}
function laid(d,w=6,k='#4d6671',l='#9faaa3'){
  S(d,ink,w+3);S(d,k,w);group(()=>S(d,l,1.1),-.6,-.6);
}
function vent(x,y,w,h,bars=1,trim='#7e9399',shade=dark){
  group(()=>{
    const d='M-11 60V25Q-11 11 0 0Q11 11 11 25V60Z';
    P(d,shade,ink,2.1);
    S('M-13 59V25Q-13 10 0-3Q14 10 14 25V60',trim,1.45);
    S('M-8 59V26Q-8 15 0 4',sea,1.1);
    if(bars){
      S('M-10 33Q-9 24 0 18Q9 24 10 33M0 17V60',trim,1.35);
      S('M-10 35Q-8 25-2 23M1 22V58','#274053',1.45);
      if(bars>1){
        S('M-9 34L0 41L9 34M-6 28V58M6 28V58','#495f6b',1.4);
        E(0,12,2.5,4,null,trim,.85);
      }
    }
    L(-15,60,15,60,ink,4);L(-14,59,13,59,trim,1.1);
  },x,y,0,w/22,h/60);
}
function salt(x,y,span,drop,weight=1){
  // The trace runs vertically down a joint. Matte veins never self-illuminate.
  for(let i=0;i<Math.round(weight*span*1.6);i++){
    const u=x+r(-span*.5,span*.5),v=y+r(-2,2);
    const h=drop*(1-abs(u-x)/span)*r(.04,.98);
    L(u,v,u+r(-.6,.6),v+h,pick(['#e4ebd539','#b6c8c764','#d5e0dc38','#728e9675']),r(.3,1.6));
    if(i%2===0)E(u,v,r(.3,2.8),r(.3,1.9),pick(['#cfe1d9a8','#8ca8aeaa','#40586671']));
  }
}
function boss(x,y,d){
  E(x+.5,y+1,d+1,d+1.15,ink);
  dot(x,y,d,R(x-d*.48,y-d*.5,d*1.5,'#dcba7e','#4e4033','#1c2528'));
}
function wallCourses(path,x,y,w,h,row=13,slope=0){
  clip(path,()=>{
    for(let i=-1;i<=h/row;i++){
      const v=y+row*i;
      S(line(x,v,'l'+w+' '+(w*slope)),'#06101c94',1.4);
      S(line(x,v+1,'l'+w+' '+(w*slope)),'#bac9c732',.75);
      for(let u=x-(i%2===0?0:row*1.2);u<x+w;){
        const b=v+(u-x)*slope,span=r(1.7,3.8)*row;
        B(u+1,b+1,span-1,row-1,pick(['#14232c18','#0e222f3b','#0514261a','#91a3a821','#98a9af10']));
        L(u,b,u+r(-.85,.85),b+row,'#0816228e',1.05);
        if(r()>.66)L(u+1,b+2,u+span*.43,b+1.8,'#c2d0c239',r(.3,1.1));
        u+=span;
      }
    }
  });
}
function air(){
  B(0,0,1600,1000,G(0,-95,0,690,'#152c44','#54748b','#9eb6bd','#ebecda','#cbdad6','#9ab7bf'));
  wash(901,318,580,420,'#fffadaec');
  wash(1312,290,271,369,'#f9f8dfa3');
  // The far shore is hidden. A slit of sky supplies the only cold light.
  for(const [x,y,dx,dy,col] of [
    [762,187,361,72,'#e1ece0'],[1194,40,385,75,'#344e6a'],[1031,164,335,26,'#eef5e5'],
    [767,301,264,39,'#98b5c3'],[1214,338,267,59,'#dbe8dc'],[658,58,378,72,'#7d9299']
  ]){
    for(let i=0;i<123;i++){
      const a=x+r(-1,1)*dx,b=y+r(-1,1)*dy;
      wash(a,b,r(36,164),r(5,dy),col+pick(['19','12','2a','30']),-.25);
    }
  }
  for(const [x,y,a,l] of [[782,-22,125,580],[977,-11,227,717],[1096,18,98,517],[1197,-22,138,536]]){
    const d=line(x,y,'l'+a+' 0l'+(-.44*l)+' '+l+'l'+(-1.68*a)+' 0Z');
    P(d,G(x,y,x-310,y+l,'#e1f4ef29','#e6f4e825','#f9eed100'));
  }
  for(let i=0;i<216;i++){
    const a=r(561,1409),b=r(92,424);
    L(a,b,a+r(9,113),b-r(.1,6),pick(['#deeae354','#c9dfdd3d','#445d7420']),r(.2,1.4));
  }
}
function horizon(){
  const right='M1190 490L1209 377L1235 358L1263 280L1283 277L1304 182L1319 184L1326 209L1345 141L1367 133L1379 93L1400 68L1420-12H1620V631H1241Z';
  P(right,G(1347,-9,1430,521,'#35536a','#6e889b','#9cb3b4','#b0c1bb'));
  const left='M-10-10H556L596 233L627 218L654 338L670 311L707 378L716 439L763 440L798 629H-10Z';
  P(left,G(537,-14,706,461,'#293a50','#7794a1','#9cb4bf'));
  for(const [d,box] of [[left,[407,0,807,585]],[right,[1220,0,1600,590]]]){
    clip(d,()=>{
      for(let j=0;j<390;j++){
        const a=r(box[0],box[2]),b=r(0,460);
        const dir=a>1000?-1:1;
        brush([[a,b],[a+dir*r(1,13),b+29],[a+dir*r(3,62),b+r(56,303)]],
          pick(['#213a4b22','#6c8d9725','#dce7dc32','#162b3b22']));
      }
    });
    hatch(d,box,4078,'#40556943',-9,48,1);
  }
  // Ghost spires on the far rim are isolated shapes, not a row of replicas.
  for(const [x,y,s,lean] of [[619,405,-.61,-.18],[664,316,.42,-.01],[716,422,.32,.05],[749,354,.76,.072],
    [797,290,.57,-.1],[832,338,.37,.025],[972,303,.69,.07],[1172,285,.58,-.03],[1211,303,.44,.03],
    [1281,271,.51,.025],[1311,242,.89,.06],[1375,179,.56,.05],[1471,221,1.08,-.08],[1531,259,.74,.1]]){
    group(()=>{
      P('M-54 570L-37 23L-41 8L-35-16L-34-72L-23-15L-6-94L-4-143L3-168L10-83L24-14L32-29L34-75L38-27L48 7L42 25L51 564Z',
        G(-55,0,47,-3,'#627e8e','#46657a','#2e4a60','#45647a'),dark,1.2);
      S('M-42 23H41M-38 19H38M-33 9L29 8M0-170V-188','#304863',2.4);
      for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)vent(k*17,44+j*73,10,47,0,'#73868d','#26445a');
    },x,y,lean,abs(s));
  }
  B(0,-4,1600,702,G(0,53,0,586,'#bed2d400','#cddfdf89','#cfdfd8b8','#d3ded7df'));
  wash(753,341,398,266,'#f9f3d9aa');
  wash(1183,288,349,301,'#eff3dcb3');
}


function span(x,y,X,Y,rise,thick,colour,rail=true){
  // A true pointed arch, shouldered at both ends. The distance between
  // springer and crown is independent of the slope of the parapet.
  const length=hypot(X-x,Y-y),theta=atan2(Y-y,X-x);
  group(()=>{
    const w=length,u=w*.5,h=rise,t=thick;
    const curve=(q,v)=>'M'+q+' '+(h+t)+'Q'+(q+w*.01)+' '+(t+h*.4)+' '+u+' '+(t+v)+
      'Q'+(w-q-w*.01)+' '+(t+h*.4)+' '+(w-q)+' '+(t+h);
    const d=curve(0,0)+'L'+w+' 0H0Z';
    P(d,G(0,0,0,h+t,colour,'#263848','#132332'),ink,2.1);
    tooth(d,[0,0,w,h+t],Math.floor(w*2.7),3,18);
    S(curve(5,6),ink,6);
    S(curve(5,6),'#859797',2);
    S(curve(-6,-6),ink,2);
    if(w>142){
      for(const dir of [1,-1])group(()=>{
        P('M16 19H48L18 60L12 87Z','#10202f',ink,2);
        S('M16 23H41L18 55','#789097',1);
        for(let i=0;i<8;i++){
          const a=(i+.3)/8,b=1-a;
          const px=2*b*a*(.01*w)+u*a*a,py=t+h*(b*b+.8*b*a);
          L(px-1,py,px-6-a*3,py-5-a*5,'#0e1e2b',1.45);
        }
      },dir===1?0:w,0,0,dir,1);
    }
    L(0,1,w,1,ink,6.7);L(0,.3,w,.3,'#a5b6ae',1.5);
    L(0,t*.55,w,t*.55,ink,2.3);L(0,t*.55-1,w,t*.55-1,'#667984',1.1);
    if(rail){
      for(let j=7;j<w;j+=13){
        B(j,-8,4.5,10,ink);L(j,-7,j,0,'#71919d',1);
      }
      L(-1,-9,w+1,-9,ink,2.4);L(0,-10,w,-10,'#b3c2b6',1.15);
    }
  },x,y,theta);
}
function stoneNeedle(x,y,z,drop,k=0,pitch=0){
  group(()=>{
    const shaft='M-14 '+drop+'L-12 11L-15 2L-15-6L-11-8L-11-30L-8-35L-1-88L8-35L11-30L11-8L15-6L16 3L12 11L14 '+drop+'Z';
    P(shaft,strut(-16,32),ink,2.2);
    S('M-16-5L15-5M-15 1L15 1M-12 6L12 6M-10-29H10M0-84V-99',ink,2.5);
    S('M-15-6H6M-14 0L6 0M-9-30H1M0-86L-6-35M-9 10V'+drop,'#9bafaf',1.2);
    P('M0-90L9-35L2-38Z',ink);
    P('M-2-29L-3-10H4V-29L0-33Z',ink);
    if(k>0){
      S('M-8-30L-14-35L-15-61L-17-34L-13-22M9-26L14-37L16-58L17-37L13-15',ink,2.1);
      E(-14,-64,1.55,3,'#76878b',ink,1.2);
      E(15,-60,1.55,3,'#76878b',ink,1.2);
    }
    dot(0,-94,2.25,'#9ca492',ink,1.15);
    for(let i=18;i+24<drop;i+=41){
      vent(1,i,11,26,0,'#536c73');
      L(-12,i+31,13,i+31,ink,2.4);
      L(-11,i+30,9,i+30,'#7c9090',.85);
    }
  },x,y,pitch,z);
}
function rivalTower(x,y,k,drop,a=0){
  group(()=>{
    const body='M-40 '+drop+'L-37 16L-41 4L-43-6L-32-14L-28-63L-21-66L-7-119L0-148L12-103L22-68L31-62L35-13L43-9L43 1L36 16L41 '+drop+'Z';
    P(body,G(-40,0,44,0,'#445764','#728087','#3a495b','#1b2c3b','#142437','#2e4552'),ink,2.8);
    clip(body,()=>{
      B(-30,-67,13,drop+64,'#94a9ac24');
      B(13,-63,11,drop+58,'#09162a65');
      tooth(body,[-39,-86,43,drop],786,2,27);
      for(let j=-1;j<2;j++)vent(j*15,-53,11,39,1,'#8fa6ab');
      for(let row=21;row<drop;row+=76){
        for(let j=-1;j<2;j++)vent(j*17,row,13,j===0?48:46,1,'#70858d');
        L(-40,row+60,39,row+60,ink,5);
        L(-37,row+58,30,row+58,cold,1);
        L(-36,row+65,39,row+65,dark,3.8);
      }
    });
    P('M-28-65L-18-88L0-154L13-102L28-65L8-70L0-81L-10-70Z',
      G(-19,-87,23,-90,'#63798b','#21364a','#0d192a','#213549'),ink,2.3);
    S('M-25-67H24M-33-61H34M0-153V-172M0-150L-6-97L-15-71M2-150L9-91L16-69',ink,3);
    S('M-23-66L-13-89L0-147M-27-62H13M-4-79L0-84L10-69',cold,1.1);
    E(0,-167,2,3,bronze,ink,1.1);
    for(const dir of [-1,1])stoneNeedle(33*dir,-23,.49,(drop+23)*2.06,0,dir*-.027);
    for(let y0 of [-8,-3,8,13]){
      L(-46,y0,45,y0,ink,4.5);L(-44,y0-1,38,y0-1,'#758b8e',1.25);
    }
  },x,y,a,k);
}
function fartherWorks(){
  span(365,384,655,323,170,23,'#4e6774');
  span(667,371,874,314,148,19,'#637683');
  span(719,450,997,359,209,29,'#536f78');
  span(1099,222,1271,262,151,23,'#446075');
  span(1251,264,1501,338,217,27,'#5e7582');
  span(1285,367,1511,427,174,23,'#465962');
  rivalTower(654,327,.77,472,-.027);
  rivalTower(740,416,.58,423,.019);
  rivalTower(800,376,.74,395,-.029);
  rivalTower(1270,253,.67,657,.034);
  rivalTower(1321,308,.5,715,.053);
  rivalTower(1474,293,.81,531,.068);
  B(0,-6,1600,725,G(0,123,0,615,'#bfcfdf13','#c0d8daa2','#abbdc4ad','#b8ced1ea'));
  wash(720,413,244,198,'#d7e5dfac');
  wash(1269,371,300,163,'#bdd6d681');
  // Separation between the paired breakwater keep and the tidal buttresses.
  for(let i=0;i<107;i++){
    const x=r(300,1524),y=463+52*sin(x*.02)+r(-23,66);
    wash(x,y,r(59,223),r(8,40),pick(['#cdded93c','#9bb9c540','#d5ddcf3d']),-.11);
  }
  span(505,481,871,414,219,24,'#36515f');
  span(1135,308,1393,400,177,31,'#334d5e');
  rivalTower(1376,357,.85,442,.048);
  rivalTower(629,505,.5,325,-.023);
  B(0,90,1600,580,G(0,232,0,592,'#b3c3cc00','#c4d2cca5'));
  // Narrow silhouettes of gulls in the one bright opening left of the towers.
  for(const [x,y,a,k] of [[607,263,-.17,.54],[667,236,.31,.51],[694,256,-.23,.86],[723,222,.05,.58],
    [777,177,.13,.95],[798,188,-.19,.57],[732,290,-.24,.33],[1170,257,-.19,.49],[1203,238,.03,.77],[1223,216,-.39,.46]]){
    group(()=>P('M-22-7Q-8-7-1 0Q5-10 20-12Q2-6 2 6L-1 4L-7 7L-3 2Q-8-3-22-7Z','#182839'),x,y,a,k);
  }
}


// The high keep rises from two unequal spurs. Its near elevation is seen
// from below and from the grotto side; the light falls across its left cheek.
function rosette(x,y,k){
  group(()=>{
    for(const [d,f,s] of [[43,ink,ink],[40,strut(-41,83),dark],[36,'#0d1d2b','#819699'],[32,'#101822','#273d4d']])dot(0,0,d,f,s,1.3);
    for(let i=0;i<12;i++){
      group(()=>{
        P('M-3-7Q-11-18 0-30Q10-20 3-7L0-5Z',G(0,-9,0,-29,'#536675','#26384b',i%3===0?'#394f5b':'#152535'),ink,1.3);
        S('M-3-10Q-9-18 0-29Q5-24 5-18','#8b9b99',1.25);
        L(-2,-30,-7,-34,'#7f918a',1.3);
        L(3,-30,6,-34,'#536b72',1.3);
        boss(0,-38,1.18);
      },0,0,PI*i/6);
    }
    dot(0,0,10,'#4e625e',ink,2.4);dot(0,0,6,'#162a34','#bcc5ac',1.25);
    S('M-40 1Q-41-32-14-38M-30-13Q-18-32 4-33M18 37L29 26',chalk,1.2);
  },x,y,0,k,k*1.08);
}
function lanceHead(x,y,w,h,heads=3){
  group(()=>{
    const casing='M-39 155V68Q-39 24 0 0Q39 24 39 68V155Z';
    P(casing,G(-40,43,43,47,'#08101b','#1d3242','#101928'),ink,2.8);
    S('M-42 155V66Q-42 24 0-6Q42 24 42 66V155','#8da4a7',2);
    S('M-36 155V66Q-36 24 0 5Q36 24 36 66V155','#3a505e',2.4);
    clip(casing,()=>{
      for(let j=0;j<heads;j++){
        const a=(j+.5)*66/heads-33;
        vent(a,63+abs(a)*.55,49/heads,91-abs(a)*.55,1,'#76878b','#081322');
      }
      rosette(0,43,.42);
      S('M-34 75L-20 43M34 75L20 43M0 21V-5','#617780',2.7);
      tooth(casing,[-34,41,36,142],188,1,20,.89);
    });
    L(-45,156,45,156,ink,6);L(-43,154,40,154,'#a4b8ac',1.8);
  },x,y,0,w/78,h/155);
}
function rib(x,y,lean,d,side=1){
  group(()=>{
    const edge='M-13 18L-9-23L0-37L9-23L13 18L10 28L13 109L19 124L19 133L15 135L18 '+d+'H-16L-13 132L-14 123L-11 110L-10 33Z';
    P(edge,strut(-17,35),ink,2.05);
    clip(edge,()=>{
      tooth(edge,[-17,0,14,d],302,.5,20,1.3);
      B(-10,26,4,d,'#acbdb736');
      S('M-9 10L0-24L8 10M0-21V16M-14 17H16M-13 25H14M-13 110H14M-16 121H20M-16 131H21',ink,2.7);
      S('M-12 15H12M-13 23H6M-13 118H14M-13 130H12M-7 32V108M-6 146V'+d,'#a6b5ad',1.1);
      S('M8 32V108M9 149V'+d,'#0d2132',2);
      vent(0,46,9,47,0,'#556b75');
      salt(-5,131,11,45);
    });
  },x,y,lean,side,1);
}
function highTower(){
  // Long shoulder flung to the lower watch tower. A narrow stair is visible
  // through three tall apertures cut into the spandrel.
  const brace='M1070 310Q1160 301 1210 362L1291 430L1286 559L1261 539Q1244 386 1094 369Z';
  P(brace,G(1068,310,1191,439,'#5e7584','#25394a','#091322'),ink,3.8);
  S('M1084 301Q1169 309 1225 367L1283 416',dark,12);
  S('M1084 298Q1169 306 1225 364L1283 413','#748b92',2.1);
  S('M1098 364Q1232 378 1266 508M1094 355Q1231 365 1273 501','#50636c',3.3);
  for(const [a,b,h] of [[1164,324,44],[1184,338,41],[1205,357,47],[1225,377,49],[1245,398,50]])vent(a,b,13,h,0,'#647b82','#a9b9b8');
  // Outside stair and keeper's lift on the side facing away from the light.
  const shaft='M943 511L966 246L1028 200L1116 240L1159 460L1152 513Z';
  P(shaft,G(953,287,1133,265,'#445868','#789091','#54717a','#445b69','#293c50','#102338','#26384b'),ink,3.7);
  P('M1067 210L1115 240L1161 471L1080 472Z','#0916298d');
  wallCourses(shaft,944,205,214,309,14,-.014);
  tooth(shaft,[937,212,1152,506],1872,0,26,1.23);
  P('M947 448L953 352L1041 333L1146 339L1166 442Z',strut(947,203),ink,3.4);
  wallCourses('M947 448L953 352L1041 333L1146 339L1166 442Z',942,337,230,121,13,-.04);
  // Raised octagonal lantern over the nave.
  const cap='M970 246L993 195L1015 156L1026 109L1031 90L1036 117L1058 174L1082 206L1115 245L1084 256L1000 260Z';
  P(cap,G(977,196,1096,163,'#192e42','#48677a','#28465f','#142238','#102037'),ink,3.6);
  clip(cap,()=>{
    P('M1031 94L1046 251L1076 256L1049 182Z','#0a15249b');
    P('M1031 94L999 227L1000 251L1018 252Z','#76919655');
    tooth(cap,[969,139,1124,257],736,-1,9);
    for(let j=0;j<14;j++){
      const v=119+j*9.5,w=19+j*4.8;
      S(line(1031-w,v,'q'+w+' 5 '+w*2+' -2'),'#0c1825ae',1.8);
      S(line(1032-w,v+1,'q'+w+' 5 '+w*2+' -2'),'#b9d1c62b',.87);
    }
    for(const u of [977,990,1009,1031,1060,1084,1108]){
      S(line(1031,92,'Q'+(1031+.27*(u-1031))+' 187 '+u+' 260'),dark,3.2);
      S(line(1030,94,'Q'+(1029+.27*(u-1031))+' 187 '+(u-2)+' 260'),u<1040?'#a3b8b8':'#4e6979',1.25);
    }
  });
  S('M1031 120V72M1025 101H1036',ink,3.2);
  E(1031,83,3.3,5.1,'#55727b',dark,1.8);
  P('M1031 80L1026 73L1031 59L1036 73Z',strut(1027,7),ink,1.7);
  S('M1030 64L1028 72M1028 81L1029 84','#d2d3b9',1.1);
  // Broad recessed louvre cut into the roof. Seen in silhouette from below.
  P('M1003 239L1005 212L1031 174L1058 210L1062 240Z',strut(1001,61),ink,2.7);
  S('M995 222L1030 168L1066 218',ink,7.8);
  S('M997 218L1030 165L1064 212','#8fa4a4',1.7);
  for(let j=-1;j<2;j++)vent(1031+j*11,196+abs(j)*11,8.5,35-abs(j)*11,0,'#72878d');
  for(const [d,w] of [['M958 237L1077 232L1127 245',10],['M965 244L1079 239L1126 252',7],
    ['M968 257L1073 251L1125 262',7],['M959 352L1077 342L1143 349',8],
    ['M954 361L1077 353L1144 359',6],['M948 374L1072 365L1146 373',9]])laid(d,w,'#314450','#a3b2ac');
  for(let j=0;j<12;j++){
    const u=977+j*8.1,v=249-j*.35;
    brush([[u,v],[u+5,v-.4],[u+5,v+6],[u+2,v+9],[u,v+8]],'#2a3c4b',ink,1);
  }
  for(const [u,v,w] of [[992,278,18],[1056,276,17],[1095,275,14],[1115,286,13]])vent(u,v,w,55,2,'#829897');
  lanceHead(1025,258,37,79);
  for(const [u,v] of [[985,379],[1003,378],[1022,376],[1041,375],[1061,374],[1098,374],[1119,378]])vent(u,v,13,51,1,'#69838c');
  for(const [a,b,k,h] of [[972,226,.069,238],[1076,220,-.035,241],[1117,248,-.12,236]]){
    rib(a,b,k,h);
    stoneNeedle(a,b-4,.65,22,1,k);
  }
  stoneNeedle(1001,220,.37,61,0,.03);
  stoneNeedle(1060,213,.33,75,0,-.04);
  S('M964 260L953 410M1013 265L1006 335M1086 277L1090 333M1123 272L1130 313','#bfc9be',1.25);
  salt(1005,354,16,27);salt(1053,351,26,23);salt(974,239,8,33);
}


function otherSpur(){
  // Lower, steeper turret to the left of the roof. Its cast shadow connects
  // both parts of the keep; the bridge passes behind the nave.
  span(774,428,872,301,110,16,'#3f5967',false);
  span(875,309,980,281,136,18,'#243447');
  rivalTower(870,304,1.04,300,-.023);
  stoneNeedle(825,369,.73,188,1,.062);
  stoneNeedle(900,335,.68,163,1,.007);
  P('M815 477L819 386L864 336L892 335L914 381L940 477Z',G(813,407,891,378,'#506777','#253648','#0a1626'),ink,3.8);
  S('M814 394L859 332L905 350',ink,12);
  S('M815 390L856 329L899 344','#85969c',2.45);
  lanceHead(856,352,43,86,2);
  stoneNeedle(843,334,.46,261,1,.028);
  // Tiny cantilevered chapel and black corbel below the eaves.
  P('M744 496L758 407L782 369L812 388L817 478Z',strut(751,72),dark,2.4);
  P('M751 409L766 379L783 312L802 368L815 401L783 392Z',G(753,352,819,352,'#788d9a','#2e4157','#0e1a2a'),ink,2.7);
  S('M783 296L783 341L770 391M783 330Q787 382 808 399M746 414L787 401L821 411',ink,2.6);
  S('M756 401L768 379L782 318M753 413L784 402','#9caeb2',1.45);
  vent(776,414,14,47,1);vent(795,420,9,38,0);
  dot(783,310,2.3,cold,ink,1.25);
  // Broken timing chain, slack with the weight of the tide.
  S('M709 355Q787 456 840 323M691 360Q773 427 815 353','#1b2b3b',2.1);
  S('M750 388Q781 396 794 388','#9caea8',1.2);
}
function tideGallery(){
  // The left curve is substantially farther away. Low arches are drowned
  // almost to the crown, as in the description of the first crossing.
  const west='M-12 293Q469 376 835 466L846 707H-12Z';
  P(west,G(481,382,513,647,'#15283a','#354b59','#566975','#263b49'),ink,3);
  clip(west,()=>{
    for(let i=0;i<16;i++){
      const v=292+16*i;
      S(line(-8,v,'q481 83 847 173'),'#122130ad',2.4);
      S(line(-8,v+1,'q481 83 847 173'),'#697d8275',.87);
      for(let j=0;j<20;j++){
        const a=j*47+(i%2?11:35),b=v+a*.18+.000033*a*a;
        L(a,b,a-.5,b+16,'#162436ac',1.4);
      }
    }
    for(let j=0;j<15;j++){
      const a=120+j*47,b=343+.204*a;
      vent(a,b,24,85,1,'#76878b','#122031');
      vent(a,b+108,27,83,1,'#617882','#182635');
      if(j%2===0)rib(a-23,b-3,.048,270);
    }
    tooth(west,[337,364,827,669],3403,-1,22);
  });
  S('M-8 334Q469 414 836 498M-8 294Q466 376 836 467',ink,7.8);
  S('M-8 330Q469 410 836 494M-8 291Q466 373 836 464','#93a79f',2.4);
  for(let j=0;j<26;j++){
    const t=j/26,a=940*t-105*t*t,b=291+164*t+9*t*t;
    brush([[a,b],[a+1,b-14],[a+16,b-11],[a+15,b+3]],'#2a4150',ink,1.65);
    L(a+2,b-14,a+16,b-11,'#899fa2',1.5);
  }
  rivalTower(530,385,1.15,275,.026);
  stoneNeedle(571,410,.77,359,1,-.027);
  const east='M1169 484Q1426 369 1619 211V726H1193Z';
  P(east,G(1235,496,1627,567,'#29414d','#58717a','#334b5b','#182638'),ink,3.4);
  clip(east,()=>{
    for(let j=0;j<18;j++){
      const v=480+18*j;
      S(line(1169,v,'Q1426 '+(v-115)+' 1619 '+(v-273)),ink,1.8);
      S(line(1169,v+2,'Q1426 '+(v-113)+' 1619 '+(v-271)),'#83979a7f',1.3);
      for(let k=0;k<11;k++){
        const t=k*.098+(j%2?.052:0),a=1169+514*t-64*t*t,b=v-230*t-43*t*t;
        S(line(a,b,'l1 18'),'#0b1725bd',1.5);
      }
    }
    tooth(east,[1142,205,1632,699],5763,-1,30);
    for(let j=0;j<10;j++){
      const t=.14+j*.088,a=1169+514*t-64*t*t,b=480-230*t-43*t*t;
      vent(a,b+41,25+j*1.1,91+j*11,2,'#829697');
      if(j%2===0)rib(a-25,b+15,-.045,390,1.16);
      if(j>2)lanceHead(a,b+173+j*12,32+j*1.1,152,1);
    }
  });
  S('M1169 480Q1426 365 1619 207M1169 488Q1426 373 1619 215M1169 507Q1426 392 1619 234',ink,7);
  S('M1169 478Q1426 362 1619 204M1169 505Q1426 389 1619 231','#8fa6ab',2.65);
  for(let j=0;j<14;j++){
    const t=.1+.071*j,a=1169+514*t-64*t*t,b=480-230*t-43*t*t;
    brush([[a,b],[a,b-19],[a+19,b-28],[a+23,b-10]],'#26394d',ink,2.6);
    L(a+1,b-19,a+18,b-28,'#809b9d',1.4);
  }
  salt(1434,457,36,78);
  B(0,120,1600,561,G(0,389,0,656,'#acbbbb00','#9cb0b527','#88a4a8a6'));
  wash(711,568,182,155,'#abc3c196');
  wash(1418,562,191,100,'#bed1c475');
}
function nave(){
  // Behind the gate is a fan of life-sized lancets and one rose on a steep
  // pediment. From below the iron roundel reads against the strip of sky.
  const basilica='M793 611L820 409L885 368L961 298L1041 361L1191 416L1255 688H750Z';
  P(basilica,G(847,149,1145,514,'#445868','#507080','#213545','#0e1e2c'),ink,3.5);
  wallCourses(basilica,792,321,462,326,16,-.02);
  tooth(basilica,[801,304,1179,534],1807,-1,19);
  P('M1044 358L1105 338L1203 410L1147 436L1049 419Z',G(1045,339,1184,374,'#23384a','#132438','#102034'),ink,2.5);
  for(let j=0;j<8;j++){
    const x=1051+j*11.4,v=370+j*6.4;
    S(line(x,v,'l34-29'),'#0a1422',3.3);
    S(line(x+2,v,'l34-28'),'#526879',1.4);
  }
  const front=P('M860 496L888 368L962 291L1046 367L1057 503Z',G(897,338,1021,419,'#52707f','#374e60','#273849','#102134'),ink,3.5);
  wallCourses(front,875,302,201,146,11,-.03);
  for(const [d,w] of [['M875 373L961 282L1058 368',10],['M890 380L961 303L1045 372',6],
    ['M892 397L961 317L1043 383',4],['M877 427L965 431L1064 426',6]])laid(d,w);
  for(let j=0;j<7;j++){
    const t=(j+.21)/7;
    for(const s of [-1,1]){
      const x=961+s*t*(s===1?97:85),y=282+t*89;
      P(line(x,y,'l-4-7 4-11 4 11Z'),strut(x-3,7),ink,1.2);
    }
  }
  stoneNeedle(961,278,.36,52,1);
  vent(906,378,13,48,1,cold);vent(1025,375,12,52,1,cold);
  rosette(965,383,.92);
  for(const [u,v,l] of [[888,378,.052],[1044,373,-.062],[1107,376,-.07]]){
    rib(u,v,l,137);stoneNeedle(u,v,.46,33,1,l);
  }
  for(const [u,v,h] of [[835,425,103],[859,411,118],[1081,390,120],[1138,402,103],[1157,407,98]])vent(u,v,17,h,2,'#758b8e');
  salt(932,410,21,34,.5);salt(1042,391,13,28,.8);
}


function keepGate(){
  // The door is barred and silent. At this distance the keeper cannot be seen;
  // the great iron relief has not yet been reached.
  const gate='M749 668L770 507L840 466L962 420L1103 460L1229 455L1279 673Z';
  P(gate,G(733,537,1218,549,'#182635','#25394a','#566b72','#394b5a','#142331','#23394a'),ink,3.8);
  wallCourses(gate,757,418,508,252,16,.014);
  tooth(gate,[752,417,1234,679],3086,-.3,25);
  for(const [x,y,w] of [[803,513,31],[1136,482,37],[1171,473,24]])lanceHead(x,y,w,122,2);
  const vault=(q=0,base=669)=>'M'+(845-q)+' '+base+'L'+(854-q)+' 576Q'+(859-q)+' '+(503-.46*q)+' 964 '+(440-q)+'Q'+(1078+q)+' '+(499-.6*q)+' '+(1083+q)+' 575L'+(1092+q)+' '+base;
  const stepping='M817 666L822 570Q828 484 964 409Q1101 475 1116 569L1129 666Z';
  P(stepping,G(805,601,1109,609,'#253541','#627076','#314557','#4d5960','#263645'),ink,3);
  const spandrels=[
    [-23,1.3,'#574d40'],[42,3,'#1c2a38'],[34,8,'#35424c'],[29,4,'#748282'],
    [19,12,'#293b4b'],[11,7,'#465967'],[5,3,'#748685'],[-3,9,'#213245'],[-12,8,'#536675'],[-18,4,'#263b43'],[-23,3,'#867456']
  ];
  for(const [q,w,col] of spandrels){
    S(vault(q),ink,w+4.5);S(vault(q),col,w);
    if(w>5)S(vault(q+1.6),'#859596',1.25);
  }
  for(const dir of [-1,1]){
    for(let i=0;i<18;i++){
      const t=i/18,u=1-t,l=dir===1?119:110,b=dir===1?114:105;
      const x=964+dir*(l*t*t+2*b*u*t),y=440*u*u+2*502*u*t+576*t*t;
      const vx=dir*(2*l*t+2*b*(1-2*t)),vy=-880*u+1004*(1-2*t)+1152*t;
      group(()=>{
        const d='M-5-8L-6-25L5-25L5-8Z';
        P(d,G(0,-29,-3,-5,pick(['#465969','#465761','#283e4f']),'#203244'),ink,1.1);
        L(-4,-24,-4,-10,'#829696',1);
        if(i%3===0)boss(-1,-18,1.95);
      },x,y,atan2(vy,vx),1,dir);
    }
    const a=dir<0?847:1091;
    for(let j=0;j<6;j++){
      L(a+dir*6,578+j*14,a+dir*30,579+j*14,ink,1.85);
      L(a+dir*7,580+j*14,a+dir*20,581+j*14,'#73868a',.9);
    }
  }
  const port=vault(-24)+'Z';
  P(port,G(871,580,1050,572,'#09131d','#182636','#07121f','#213343'),ink,2.5);
  clip(port,()=>{
    P(vault(-35)+'Z',G(870,573,1043,592,'#121b27','#010c18','#06131f','#172a35'),ink,2.5);
    for(let j=-7;j<=7;j++){
      const u=964+12*j;
      L(u,443,u+j*.65,662,'#324048',6.3);
      L(u-2,443,u-2+j*.65,662,'#67716c',1.15);
      L(u+3,443,u+3+j*.65,660,ink,2.15);
    }
    for(let j=0;j<4;j++){
      const h=506+35*j;
      L(858,h,1078,h,ink,11);L(858,h-1,1078,h-1,'#243545',5.5);
      L(866,h-3,1050,h-3,'#86795d',1.25);
      for(let k=-7;k<=7;k+=2)boss(964+12*k,h-1,1.6);
    }
    P('M930 562L962 541L997 560L1000 586L965 608L929 585Z',bronzeAge(919,94),ink,2.8);
    P('M938 573Q959 556 990 573Q963 591 938 573Z',ink,'#b19161',1.2);
    for(let j=-3;j<=3;j++)L(964+j*6,571-4*cos(j*.41),964+j*6,573+7*cos(j*.41),bronze,1.2);
    B(850,542,238,141,G(864,525,861,658,'#0d213100','#1b34447d','#425c69cb'));
    wash(964,542,99,131,'#020a1259');
  });
  for(const q of [-31,-38])S(vault(q),'#58666a89',1.1);
  // Keystone of the old elevation, worn and crusted, with the crown of the tide.
  const lock='M941 422L963 406L985 421L975 449L963 459L953 447Z';
  P(lock,strut(941,45),ink,2.7);
  P('M950 424L958 429L964 417L970 429L978 423L974 438H954Z',bronzeAge(951,26),ink,1.2);
  S('M955 442q5-4 9 0t9 0','#c5ab7d',1.4);
  salt(954,444,8,17);salt(980,435,10,26);
  for(let i=0;i<2;i++){
    const u=i?1097:830;
    const dir=i?1:-1;
    rib(u,520,-.05*dir,159);
    stoneNeedle(u,508,.55,32,1);
    for(let j=0;j<4;j++){
      const v=572+j*22;
      P(line(u+3*dir,v,'l'+(19*dir)+' 0l'+(7*dir)+' 8H'+(u-6)+'Z'),strut(u-15,33),ink,1.8);
    }
    salt(u,530,16,43);
  }
  S('M805 497L837 465L863 458M1070 448L1110 467L1135 461','#273548',8);
  S('M805 494L837 462L864 455M1070 445L1110 464L1132 458','#9ca7a1',2.2);
  // Stone threshold nearly swallowed by black water. Only three of the
  // broadest courses still stand above the waves.
  for(let j=0;j<5;j++){
    const x=865-j*12,y=607+j*9,w=204+j*23;
    P('M'+x+' '+y+'h'+w+'l14 5v8h-'+(w+28)+'v-8Z',G(x,y,x+w,y,'#2c4151','#415565','#61767b','#364c5c','#273e4d'),ink,1.6);
    L(x-12,y+5,x+w+13,y+5,cold,1.3);
    for(let i=0;i<6;i++)L(x+i*39+j,y+.2,x+i*39+j-3,y+11,'#172839',1.3);
  }
}
function lowBastion(x,y,k,h,d=1){
  group(()=>{
    const face='M-71 '+h+'L-49 57L-62 41L-65 25L-63 7L-42-9L34-14L67 5L68 22L57 47L47 55L62 '+h+'Z';
    P(face,G(-64,67,61,71,'#112336','#4c6775','#354b5a','#647b80','#26394a','#0d1928','#162837'),ink,3.6);
    wallCourses(face,-62,-6,139,h+6,15,-.027);
    clip(face,()=>{
      P('M-65 38L-33 48L-50 292L-64 300Z','#132b3b85');
      P('M-14 40L15 40L37 305H-32Z','#9fb3ab19');
      P('M14 37L43 32L56 '+h+'H32Z','#0a1a2990');
      tooth(face,[-63,1,71,h],1879,-1,20);
      for(const [a,w,v] of [[-36,15,79],[-8,22,73],[24,17,66],[42,8,64]])vent(a,v,w,63,2,'#8fa2a0');
      for(const [a,w,v] of [[-35,25,176],[0,31,174],[34,19,170]])vent(a,v,w,78,1,'#617778');
      for(let v of [60,150,162,239,250]){
        S('M-62 '+v+'l30 6 54-3 40-12',ink,6.1);
        S('M-61 '+(v-2)+'l31 6 51-3 41-12','#849792',1.4);
      }
    });
    // Machicolations and lancet cuts beneath a half-broken parapet.
    for(let i=0;i<8;i++){
      const x0=-57+16*i,y0=37+(i<3?i*3:9-i*2.7);
      P(line(x0,y0,'l6 2 7-3 -1 16 -4 5 -7-4Z'),strut(x0,13),ink,1.45);
    }
    P('M-67 29L-65 1L-42-8L31-18L66-4L72 18L41 31L-30 39Z',strut(-70,143),ink,3);
    for(let j=-3;j<=3;j++){
      const u=j*18,b=11-j*3-(j===-3?8:0);
      vent(u,b,7.1,14,0,'#617073');
    }
    laid('M-67 26L-31 34L34 28L71 17',5.2);
    laid('M-67-2L-32 6L34-2L68-14',5.5);
    P('M-60-6L-33-16L31-22L67-12L32 0L-27 4Z','#111c28',ink,1.5);
    for(const [u,v,w,t] of [[-68,-23,14,19],[-42,-17,16,21],[-9,-22,16,21],[25,-28,13,22],[52,-35,12,22]]){
      P(line(u,v,'l'+w+' -2 5 5v'+t+'l-'+(w+4)+' 2Z'),strut(u,w+4),ink,1.9);
      L(u+1,v+1,u+w,v-1,'#a4b9b1',1.3);
      L(u+w,v,u+w,v+t-1,ink,1.6);
    }
    for(const [u,v,sw] of [[-35,51,17],[9,43,9],[41,34,11],[-34,150,28],[12,165,21],[-22,249,21],[37,162,8]])salt(u,v,sw,39,.7);
    for(let q=0;q<2;q++){
      const t=q?1:-1;
      P('M'+(48*t)+' 138L'+(65*t)+' 152L'+(73*t)+' '+h+'H'+(42*t)+'L'+(43*t)+' 151Z',strut(t>0?40:-69,31),ink,2.1);
      S('M'+(44*t)+' 164H'+(64*t)+'M'+(46*t)+' 171H'+(65*t),ink,2.7);
      S('M'+(44*t)+' 162H'+(64*t)+'M'+(47*t)+' 174V'+h,'#839698',1.3);
    }
  },x,y,0,k*d,k);
}
function landing(){
  lowBastion(725,394,.99,282);
  lowBastion(1207,357,1.26,260,-1);
  P('M1147 510L1136 583L1123 604L1119 667H1176L1173 619L1158 607Z',strut(1119,58),ink,2.6);
  S('M1131 607L1145 594L1167 608M1125 617H1172','#8ba1a1',1.75);
  const wall='M628 603L770 558L855 586L855 667H580Z';
  P(wall,G(634,506,673,661,'#354a58','#1f3546','#101f2d'),ink,3.25);
  wallCourses(wall,590,559,265,117,15,-.035);
  for(const [u,v,sz] of [[660,608,.6],[707,590,.72],[751,573,.88],[800,588,.79]])group(()=>{
    P('M-18 159L-16 30Q-13 9 0 0Q16 10 17 31V160Z',dark,ink,4.2);
    S('M-22 136V36Q-19 9 0-5Q21 10 23 30V161','#768888',3);
  },u,v,0,sz);
  S('M612 605L767 551L855 583M614 614L767 560L851 592',ink,6);
  S('M617 601L767 548L849 578M630 607L767 557L853 589','#7d9799',1.65);
  for(let i=0;i<11;i++){
    const a=621+i*21,b=a<767?603-(a-614)*.35:550+(a-767)*.36;
    P(line(a,b,'v-10l10-2 2 12Z'),strut(a,12),ink,1.25);
  }
  salt(793,568,25,49);
  // The flooded ridge is broken by a single side sluice. A cross opening
  // above it leads into the dry part of the eastern wall.
  const trench='M1269 707L1267 527L1302 486L1370 466L1412 481L1459 626L1530 711Z';
  P(trench,G(1267,536,1458,485,'#132837','#344e5c','#465f6a','#1d3145','#0b1725'),ink,3.4);
  wallCourses(trench,1266,440,267,267,15,-.034);
  P('M1304 586L1304 536Q1308 511 1341 497Q1379 507 1383 535V586Z',dark,ink,3.5);
  laid('M1298 585V536Q1301 509 1341 489Q1387 505 1391 536L1397 585',6);
  laid('M1288 579V538Q1293 496 1341 480L1383 494',4);
  for(let i=-3;i<=3;i++){
    const a=1340+i*10;
    L(a,502+abs(i)*6,a,566,'#2d4450',4);L(a-1,505+abs(i)*6,a-1,566,'#657780',.83);
  }
  L(1306,534,1382,534,ink,6);L(1306,532,1382,532,'#5d6e70',1.5);
  P('M1295 552L1389 548L1403 565L1397 573L1283 577L1282 568Z',strut(1286,114),ink,2.6);
  S('M1287 567L1397 562','#9aafa3',2);
  salt(1315,550,34,39);salt(1383,545,25,52);
  salt(1365,481,22,36);
  // Crown of the incoming fall. Its foot is painted after the dark tide.
}


function torches(){
  // Small human-scale brazier baskets. Their glow splashes on the side
  // mouldings and not under the soffit of the arch.
  for(const [x,y,k,d] of [[841,523,.94,1],[1088,518,1,-1]]){
    wash(x,y,198*k,193*k,'#ec802428');
    wash(x,y,112*k,134*k,'#f5933956');
    wash(x,y,41*k,76*k,'#ff912a86');
    group(()=>{
      P('M-16 51L-10 33L-10 6L4 5L4 37L15 43L12 50L4 54L-1 67L-7 54Z',bronzeAge(-14,28),dark,2);
      S('M-7 45L-2 68L11 46M-9 12L-7 36L2 43M-4 60L-3 81',ink,3.8);
      S('M-4 18L-5 34L8 44M-10 39L-5 59',sun,1.3);
      P('M-17 1H16L11 23L4 28H-5L-11 24Z',G(0,0,0,27,'#f6b94c','#893f1c','#1d1c24'),ink,2.1);
      for(let j=-2;j<3;j++)L(j*7,4,j*4,24,ink,2.3);
      S('M-19 0H19M-16 7H16M-14 16H13M-10 24H11M-6 28H7',ink,3.8);
      S('M-17-1H17M-14 6H14M-12 15H11M-8 23H10','#eebc76',1.25);
    },x,y,0,k*d,k);
    group(()=>{
      const plume='M-14 1Q-18-8-12-19L-12-12Q-2-29-4-48Q2-45 4-28L10-17L15-24Q13-18 17-11Q17-5 13 0Z';
      P(plume,G(0,-49,0,3,'#e6822831','#df6525','#ff931c','#fff0ad'));
      P('M-10 0Q-10-11-3-15L2-29Q2-18 7-14Q13-10 9 0Z',G(0,-27,0,0,'#ffb83c','#fffcc4','#fff4ba'));
      S('M-10-10Q-6-20-4-28M7-18L11-11','#f3ac52',1.7);
      wash(0,-9,74,55,'#ffbd458c');
      wash(0,-7,34,41,'#ffe596b8');
      E(0,-4,8.5,4.2,'#fffada');
      for(let i=0;i<35;i++){
        const a=r(-21,18),b=r(-76,-12);
        L(a,b,a-.6,b-r(1,4),pick(['#f8bc6dc7','#ff842595','#eeb1509c']),r(.3,1.6));
      }
    },x,y,0,k);
  }
  for(const [d,w] of [
    ['M834 489L856 464L883 446M835 550L837 572M858 552L866 521L889 496M865 558L872 534L884 514M889 550L898 522',2.2],
    ['M1097 488L1075 465L1053 455M1090 552L1097 567M1077 559Q1062 513 1045 503M1067 553L1052 522L1040 512',2.2],
    ['M870 606L907 605M1012 608L1063 608M1026 618H1074M857 617H887M821 533L805 533M1108 530L1128 531',1.3],
    ['M770 425L779 478M1150 401L1159 462M1147 510L1136 583L1121 604M1129 484L1133 542M817 507L810 574',1.2]
  ])S(d,'#f6af61ab',w);
  for(let j=0;j<90;j++){
    const a=pick([836,1098])+r(-39,27),b=r(462,609);
    L(a,b,a+r(.6,6),b-r(.1,2),pick(['#eab6708c','#da954179','#d68c3c73']),r(.4,1.4));
  }
}
function veil(){
  for(let i=0;i<123;i++){
    const x=r(355,1658),y=606+20*sin(.027*x)+r(-26,38);
    if(abs(x-960)<161&&i%3)continue;
    wash(x,y,r(50,213),r(8,38),pick(['#c8d6ca39','#d8e6d826','#6c939c2b','#94b6bf32']),.045);
  }
  // Fine horizontal salt mark, chalky rather than a frost glow.
  for(let i=0;i<550;i++){
    const x=r(596,1422),y=589+2*sin(.037*x)+r(-6,6);
    if(x>862&&x<1062)continue;
    L(x,y,x+r(2,7),y+r(-2,3),pick(['#879e9e9d','#dce1cd61','#b4c8bd56','#657e827a']),r(.3,1.65));
  }
}
function highlights(x,y,n,base,spread=50){
  for(let j=0;j<n;j++){
    const a=x+r(-spread,spread),b=y+r(-base,base),k=r(.3,1.3)*base;
    P(line(a,b,'q'+(k*.57)+' '+(-k*.08)+' '+k+' '+r(-1,1.5)+'l-'+k*.55+' '+k*.14+'Z'),
      pick(['#cee6d789','#75a3b4a1','#9ec1c973','#bbdae772','#4875859b']));
  }
}
function tide(){
  // Reflection is painted from this canvas's live architecture before the
  // near grottos and the boat. No bitmap is loaded. Each slice of the tide
  // catches a different course of stone, with an independent offset.
  const baseline=639, px=z*samples;
  const W=Math.round(1600*px),H=Math.floor(baseline*px);
  const source=c.getImageData(0,0,W,H).data;
  const mirror=createCanvas(W,Math.ceil(365*px)),mx=mirror.getContext('2d');
  const pixels=mx.createImageData(W,mirror.height);
  B(0,baseline,1600,410,G(0,baseline,0,998,'#60818e','#2f5263','#152f43','#0b1c2b','#050e19'));
  group(()=>{
    c.globalAlpha=.73;
    // Sample one strip at a time into a single canvas. Repeated drawImage
    // on a large live surface would otherwise retain hundreds of snapshots.
    const dy=.82;
    for(let i=0;i<366;i+=dy){
      const size=i/366,a=(sin(.29*i+.2*sin(i*.57))*.7+sin(i*.086)*.34+sin(i*1.88)*.21);
      const q=baseline-1.11*i+a*(4+size*10)+r(-.8,1)*(3+size*11);
      const shift=(sin(.91*i)*.48+sin(i*.33)*.71+r(-.6,.6))*(3+size*17);
      const sy=min(baseline-3,max(0,q));
      const start=Math.floor(i*px),stop=min(mirror.height,Math.floor((i+dy)*px));
      const scale=1600/(1600+30*size), left=(shift-15*size)*px;
      for(let y=start;y<stop;y++){
        const row=Math.min(H-1,Math.floor(sy*px+(y-start)*2.4/dy))*W;
        for(let x=0;x<W;x++){
          const j=4*(row+max(0,min(W-1,Math.round((x-left)*scale))));
          const p=4*(y*W+x);
          pixels.data[p]=source[j];pixels.data[p+1]=source[j+1];
          pixels.data[p+2]=source[j+2];pixels.data[p+3]=255;
        }
      }
    }
    mx.putImageData(pixels,0,0);
    c.drawImage(mirror,0,baseline,1600,365);
  });
  B(0,baseline,1600,400,G(0,638,0,938,'#2239475c','#1328388d','#061421b8','#050e1add'));
  wash(826,703,271,127,'#6797a739',-.03);
  wash(1292,730,176,77,'#78a5b749',.07);
  // A few long sheets of black water interrupt the short, fractured tide.
  const waves=[
    ['M-20 720Q210 661 532 688L762 712Q665 702 546 725L354 741L39 753Z','#102535a6'],
    ['M519 795Q679 747 872 776L1039 808L867 796L759 813L611 831L351 803Z','#071827aa'],
    ['M726 826Q867 800 1068 835L1244 846L997 848L885 865L767 858L686 845L564 861Z','#0a1a2cbb'],
    ['M921 743Q1097 725 1381 753L1531 705L1630 751Q1451 786 1238 783L1057 761Z','#172f3dbf'],
    ['M767 709L818 704Q1001 670 1139 722L1045 714L965 724L862 715Z','#1b3544bd'],
    ['M-6 977L253 862Q517 807 755 898L915 935L1160 905L1311 924L1278 1008H-16Z','#031020cc']
  ];
  for(const [p,col] of waves){
    P(p,col);
    hatch(p,[518,643,1560,1000],479,'#7999a536',39,1,1.1);
  }
  for(let i=0;i<4908;i++){
    const x=r(-60,1610),y=baseline+Math.pow(r(),1.72)*370,k=(y-baseline)/365;
    const len=r(1.7,1.18+k*55+18),a=(.35*sin(.025*x+.21*y)+r(-.45,.43))*(1+k*4);
    const col=pick(['#90adb159','#a0b8b94f','#050e21a0','#0a1623bb','#456579a1','#050e1bbb','#102735b3']);
    if(i%3===0)S(line(x,y,'q'+len*.42+' '+(a-len*.056)+' '+len+' '+a),col,r(.4,1.3)*(1+k));
    else L(x,y,x+len,y+a,col,r(.2,1.27)*(1+k));
  }
  // Long cold moonless glints coming from the slit of sky to the left.
  for(let i=0;i<657;i++){
    const y=641+Math.pow(r(),1.6)*313,x=641-.49*(y-641)+r(-1,1)*(.51*(y-611)+103);
    const w=r(3,27)*(1+(y-639)/160);
    S(line(x,y,'q'+w*.37+' '+r(-1.5,.4)+' '+w+' '+r(-2,2)),pick(['#90b8c17c','#bbd0cc87','#5a8ea156','#8eb7c432']),r(.3,1.75));
  }
  // Torch reflections are vertically aligned with the two baskets. Each
  // breaks apart at the same swell; no uninterrupted glowing path.
  for(const [u,shift] of [[841,-.22],[1088,.17]]){
    wash(u,690,78,97,'#ca722842');
    wash(u,728,34,67,'#ef8e2d56');
    for(let i=0;i<423;i++){
      const v=Math.pow(r(),1.44),y=641+v*303;
      const a=u+shift*300*v+sin(.019*y)*v*25+(r()+r()-1)*(17+v*98);
      const w=r(1,14+v*22),f=1-v;
      if(sin(y*.41)+cos(.093*y)<-.35&&i%4)continue;
      group(()=>{
        c.globalAlpha=r(.37,.99)*(.1+f*.9);
        const col=pick(['#d57f3d','#ea9544','#faac60','#ffd88c','#ffc064']);
        P(line(a-w/2,y,'q'+w*.4+' '+(-.17*w)+' '+w+' '+r(-1.5,1.3)+'l-'+w*.48+' '+r(.3,1.7)+'Z'),col);
      });
    }
  }
  for(const [x,y,dx] of [[840,727,-37],[1123,786,-10],[1073,657,52],[960,645,17],[711,670,44],[1304,699,63]]){
    S(line(x,y,'q35 -8 75 -5t82 3l'+dx+' 4'),'#122d3d9b',2.7);
    S(line(x,y+2,'q35 -8 75 -5t82 3'),'#83acb872',1.1);
  }
  // Waves lap against the foot of the arch and submerged openings.
  for(let j=0;j<128;j++){
    const a=r(390,1600),b=640+r(-4,8),len=r(7,47);
    S(line(a,b,'q'+(.45*len)+' '+r(-5,1)+' '+len+' '+r(-2,2)),pick(['#cedfd58a','#8eafbe99','#1c36487d']),r(.3,2));
  }
  highlights(739,639,92,9,65);highlights(1177,638,86,8,66);
  highlights(845,640,57,6,43);
}
function sluice(){
  const fall='M1300 555Q1305 552 1322 555L1351 553L1374 557Q1396 576 1391 606L1398 655L1282 658Q1296 631 1289 594Q1286 569 1300 555Z';
  P(fall,G(1286,611,1397,609,'#5b83918b','#b8d5d4cb','#799caa7d','#bed7d2c2','#5172849c','#86adb4a3'));
  clip(fall,()=>{
    for(let i=0;i<182;i++){
      const a=r(1281,1386),b=r(550,580),d=r(48,107);
      const m=(a-1342)/5;
      S(line(a,b,'q'+m+' 12 '+m+' '+d),pick(['#daebe16f','#b7d0d866','#506f803f','#11304b68']),r(.2,2.3));
    }
  });
  S('M1298 563Q1284 573 1287 618L1283 638M1311 557Q1294 587 1309 642M1345 554Q1359 592 1353 629M1378 561Q1395 580 1395 629','#b9d1cfa6',1.8);
  wash(1332,648,153,49,'#b2d7d4be');
  for(let i=0;i<224;i++){
    const a=1336+r(-96,95),b=r(645,661);
    const h=(1-abs(a-1336)/140)*r(5,41);
    const col=pick(['#edf3dbb7','#c5dfd9a8','#9ab7bf8f','#5b879a55']);
    if(i%3===0)S(line(a,b,'q'+(a-1336)*.19+' '+(-h*1.5)+' '+(a-1336)*.42+' '+(-h*.6)),col,r(.25,1.4));
    E(a+r(-8,8),b-h,r(.4,2.3),r(.3,2.2),col);
  }
  for(let i=0;i<7;i++){
    const d=i*18;
    S('M'+(1263-d)+' '+(653+i*2)+'q'+(47+d)+' '+(6+i*2)+' '+(153+2*d)+' '+i,pick(['#e4f3e09a','#9ac2c68d','#a9c5c996']),r(.67,1.84));
  }
  highlights(1334,652,173,12,105);
}
function farBank(){
  air();horizon();fartherWorks();tideGallery();highTower();otherSpur();
  nave();keepGate();landing();torches();veil();tide();sluice();
}


// The upper grotto gives the title room on the left. Long vertical veins
// are tidal crusts; the harder oblique striations follow the basalt bedding.
function facet(d,x,y,X,Y,hi,lo,n=480,dx=-11,dy=35,w=1.6){
  const edge=P(d,G(x,y,X,Y,lo,hi),ink,w);
  const a=edge.getBounds();
  tooth(edge,[a[0],a[1],a[2],a[3]],n,dx,dy);
  return edge;
}
function hangingCrust(x,y,k,h,dir=1){
  group(()=>{
    const d='M-17-10L-12 11L-6 15L-3 40L-1 48L1 81L4 94L8 61L11 55L10 28L17 19L20-10Z';
    P(d,G(-17,20,19,21,'#0d1d2b','#223447','#405460','#111e2d'),ink,1.3);
    P('M-3 18L6 23L6 53L3 77L0 41Z','#455c69');
    S('M-13 6L-7 12L-4 18L0 41M9 34L8 60L4 91','#77949b',.86);
    S('M-4 1L0 20L3 23L6 41M15 5L12 13',ink,1.8);
    hatch(d,[-15,-4,20,71],122,'#acb8b660',.5,19,.84);
  },x,y,0,k*dir,h);
}
function roof(){
  // Falling water refracts the light opening behind the left spur.
  for(let i=0;i<118;i++){
    const a=557+r(-40,54),v=r(151,302);
    L(a,v,a+r(-.6,.6),v+r(12,338),pick(['#c7dee362','#e9ecdf36','#688c9349']),r(.3,1.32));
  }
  wash(597,625,126,69,'#dce8df9b');
  wash(545,658,217,68,'#b1cecf63');
  const west='M-33-20H873L819 20L781 27L747 52L714 68L700 106L685 110L641 126L627 164L600 181L602 212L569 238L555 297L536 337L538 384L519 409L541 447L515 498L489 521L493 593L530 631L541 690L-28 761Z';
  P(west,G(577,26,285,605,'#293948','#132235','#081320','#040d19'),ink,3.8);
  const east='M1110-18L1235 15L1287 42L1337 43L1362 74L1383 79L1404 132L1431 154L1425 189L1448 201L1451 252L1479 292L1469 331L1492 377L1485 414L1516 444L1502 519L1459 563L1441 626L1472 695L1613 757V-18Z';
  P(east,G(1399,112,1596,637,'#384a58','#1d2b3c','#0c1929','#061122'),ink,3.3);
  const crown='M754-20H1298L1251 16L1216 9L1201 35L1144 21L1106 46L1060 12L1017 20L968 8L906 28L890 44L866 25L828 45L795 39L741 70L691 65L725 12Z';
  P(crown,G(977,-1,969,49,'#071422','#172839','#354858'),ink,2.4);
  for(const [x,y,w,h,t] of [
    [560,181,1.15,1.65,1],[606,148,.94,1.25,1],[625,114,.47,.86,1],
    [644,91,.62,1.24,1],[687,68,.71,.88,1],[711,14,1.22,1.48,1],[734,31,.45,.42,1],
    [757,24,.51,.63,1],[797,9,.78,.85,1],[849,-3,.58,.67,1],[880,18,.53,.42,1],
    [917,-9,.53,.54,1],[1112,6,.47,.82,-1],[1195,8,1,.97,-1],[1209,6,.4,.83,-1],
    [1262,11,.74,.55,-1],[1302,17,.81,.94,-1],[1357,32,.65,.82,-1],[1392,72,.72,1.41,-1],
    [1424,107,.77,1.08,-1],[1446,172,.55,1.42,-1],[1477,194,1.09,1.38,-1],
  ])hangingCrust(x,y,w,h,t);
  // Upper bedding undercut from the right. Small shapes intrude over the
  // sky line beside the wet notch; they are not a decorative border.
  for(const [d,a,b,u,v,hi,lo,n] of [
    ['M-31-40L802-21L742 29L664 18L586 43L528 91L427 128L333 189L283 287L-28 425Z',130,126,556,8,'#1c2a3a','#071320',1638],
    ['M304-3L688-18L582 72L545 105L463 127L399 193L321 226L285 204L302 130L252 120Z',364,35,640,45,'#364654','#101b2b',756],
    ['M523 82L582 17L703-22L801-25L708 34L694 75L638 87L596 120L569 180L538 179L569 110Z',587,57,665,85,'#41505a','#162434',656],
    ['M383 352L414 179L462 98L543 70L544 154L508 198L507 258L469 338L473 403L436 414Z',399,187,538,272,'#243348','#0b1624',999],
    ['M492 188L512 99L581 71L545 135L558 198L532 232L522 309L501 350L493 392L463 477L460 348L481 302Z',489,136,536,315,'#506370','#0d1e30',913],
    ['M533 282L544 206L576 182L562 254L551 297L532 326L539 302Z',536,184,556,304,'#75919a','#203345',388],
    ['M527 143L600 117L592 171L569 197L551 237L541 198Z',549,158,590,166,'#4e6370','#152733',331],
    ['M400 443L450 344L497 328L473 410L500 445L468 516L454 523L437 586L390 594L350 552Z',383,375,503,422,'#1b2f3c','#081321',501],
    ['M494 419L511 354L523 338L528 383L513 419L531 453L514 493L493 524L482 566L465 516L476 454Z',468,409,528,488,'#293d48','#0e1725',484],
    ['M1343 1L1620-34V699L1495 633L1514 540L1482 485L1519 381L1524 325L1491 305L1490 183L1432 169L1409 86Z',1609,33,1444,221,'#203342','#07111d',1170],
    ['M1177-28L1365-21L1446 31L1488 110L1462 180L1418 132L1387 66L1342 61L1313 19L1264 24Z',1375,8,1370,91,'#293d4d','#0d1b2a',727],
    ['M1340-23L1480 67L1492 158L1521 208L1510 328L1482 292L1480 238L1443 178L1450 139L1416 53Z',1498,31,1442,225,'#4a5f6b','#111e30',662],
    ['M1447 144L1492 212L1496 252L1519 313L1486 330L1453 260L1456 204L1438 198Z',1507,175,1452,300,'#455d66','#152537',692],
    ['M1524 259L1577 279L1609 411L1582 493L1553 471L1534 501L1522 366L1498 329Z',1585,260,1490,386,'#1b3043','#081522',592],
    ['M1487 352L1529 385L1539 450L1511 536L1483 542L1497 481L1490 432L1478 392Z',1543,360,1492,466,'#304655','#122235',418],
    ['M1420 537L1442 470L1450 495L1477 478L1483 512L1528 494L1540 580L1521 626L1462 630Z',1542,496,1440,603,'#3a5761','#0d1d2c',459]
  ])facet(d,a,b,u,v,hi,lo,n,-4,28);
  for(const [d,w,col] of [
    ['M421 184L445 122L493 110L505 88L572 65M512 236L520 203L545 178M542 296L550 258L560 250L569 209',1.8,'#849b9f'],
    ['M328 257L364 223L414 173L461 149M401 377L440 319L470 218L457 211L470 145M494 529L513 493L524 448',1.4,'#586d79'],
    ['M669 77L641 85L604 110L596 153M629 120L614 156L600 167M575 168L554 204M529 339L516 395',1.45,'#a5b8b5'],
    ['M1414 70L1439 115L1443 166L1478 232M1397 118L1412 139L1427 145M1459 214L1468 265L1488 315',1.6,'#a2b3b0'],
    ['M1474 339L1485 379L1501 408M1500 447L1498 473L1471 555L1452 579M1393 85L1377 75L1350 41',1.8,'#839ba0'],
    ['M833 0L781 35L751 35L713 68M985-16L924-5L888 34M1107 35L1164-3M1199 25L1262-4',1.55,'#546d7c']
  ])S(d,col,w);
  for(const [x,y,s,h] of [[462,131,17,51],[538,203,12,101],[564,196,16,76],[600,160,17,107],[520,365,9,47],[492,496,11,45],
    [672,68,31,45],[1435,136,18,80],[1468,250,12,64],[1490,384,13,57],[1525,429,10,27],[1356,31,18,43]])salt(x,y,s,h,.62);
  for(const [x,y,h] of [[615,216,83],[619,238,77],[569,333,37],[1297,109,91],[1434,245,98],[1479,348,85],[537,439,20]]){
    L(x,y,x-.4,y+h,'#e1ebdf75',.9);
    E(x,y+h,1.2,2.7,'#e1ebdfc9');
  }
  // Old timber mooring sunk into the near stone; the eye of the chain is
  // obscured by the left page on large screens, legible in the naked plate.
  B(-1,-1,695,1002,G(71,300,662,216,'#030913da','#030d1a96','#07162500'));
}


// The high-water mark curves around the cave, unlike the coursed stone of
// the gate. Buckets of foam in the distance turn into white threads here.
function shore(){
  wash(424,734,283,66,'#030913dc',-.089);
  wash(1573,749,239,58,'#030913f0',.096);
  for(const [d,a,b,u,v,hi,lo,n] of [
    ['M231 461L306 393L398 416L450 506L444 576L476 614L472 660L359 688L275 664Z',313,529,468,513,'#1c2b38','#081220',655],
    ['M351 611L400 546L446 551L470 497L482 566L507 603L496 668L449 691L421 683L352 684Z',389,641,487,557,'#293744','#081725',738],
    ['M437 636L470 614L491 569L505 584L525 586L521 628L558 656L564 684L538 698L464 682Z',449,630,548,635,'#405667','#0d1726',516],
    ['M263 665L414 626L476 620L502 642L441 652L470 681L453 697L383 721L291 723Z',326,657,405,651,'#253644','#081320',424],
    ['M337 693L393 661L447 639L474 671L462 687L476 700L403 725L367 719L281 738Z',315,671,461,688,'#172a39','#091522',421],
    ['M456 698L469 680L501 662L529 664L538 680L582 675L610 695L534 708L489 708Z',520,707,572,675,'#354d58','#0a1a28',314],
    ['M1466 588L1485 557L1494 522L1540 503L1569 481L1623 437L1621 703L1512 659L1487 628Z',1597,598,1473,613,'#2c4354','#071420',863],
    ['M1447 607L1484 579L1493 549L1531 580L1521 647L1555 671L1573 725L1503 704L1456 658Z',1511,615,1451,590,'#48606c','#0c1826',432],
    ['M1446 617L1462 600L1489 613L1497 656L1510 672L1499 704L1490 708L1443 688L1412 683L1413 659Z',1498,706,1430,655,'#3b5560','#081421',384],
    ['M1457 641L1485 662L1520 630L1541 660L1572 584L1622 604L1625 774L1539 726L1488 708Z',1603,704,1482,665,'#233546','#061221',818]
  ])facet(d,a,b,u,v,hi,lo,n,-4,18);
  for(const [d,k] of [
    ['M389 648L422 635L465 632M449 649L470 640L477 642M482 612L492 589L489 569L509 585L525 587L520 626L559 656',.95],
    ['M481 662L518 653L519 666L546 676M538 683L551 683L576 676L596 685M455 674L421 684M407 680L417 665L443 651',1.8],
    ['M1487 627L1480 614L1456 604L1445 620L1442 640L1413 660M1492 621L1497 644M1540 670L1560 603L1569 596',1.6],
    ['M1420 671L1431 663L1442 643L1449 646M1483 662L1500 645M1505 585L1528 557L1539 525',1.1],
  ])S(d,'#abb9b697',k);
  for(const [x,y,w,h] of [[470,554,13,39],[523,614,17,38],[449,648,18,30],[550,683,19,10],[1453,609,17,58],[1428,649,19,33],[1496,645,12,30]])salt(x,y,w,h);
  for(const [x,y,k,h,t] of [[401,718,-.11,87,27],[540,703,-.052,79,24],[574,700,-.04,41,12],[1443,688,.19,58,27],[1546,724,.25,82,35]]){
    group(()=>{
      wash(0,0,h*2,t,'#779eab53');
      for(let i=0;i<136;i++){
        const a=r(-h,h),v=r(0,1),b=3*sin(a*.05)+v*v*t;
        S(line(a,b,'q6 -1.6 '+r(1,33)+' '+r(-2,1.3)),pick(['#c9e6d684','#6495a467','#779bab68','#0b1c2c98']),r(.45,1.76));
      }
    },x,y,k);
  }
  for(const [x,y,d] of [[573,699,70],[501,709,89],[1456,693,71],[1566,723,68]]){
    highlights(x,y,66,8,d);
    for(let i=0;i<35;i++){
      const a=x+r(-d,d)*.58,v=y+r(-11,1);
      const h=(1-abs(a-x)/d)*r(1,24);
      E(a,v-h,r(.25,1.52),r(.45,2),pick(['#dfede2b2','#89b3ba99','#93b3ae92']));
    }
  }
  // Another fragment of the old causeway, fallen inward on the right.
  const stone='M1326 1008L1353 922L1367 922L1397 862L1469 825L1488 793L1567 756L1598 733L1665 766V1041Z';
  P(stone,G(1415,881,1515,933,'#334956','#172935','#08131e','#040c18'),ink,3.8);
  wallCourses(stone,1267,731,376,269,51,-.47);
  for(const [d,hi,lo,x,y,u,v] of [
    ['M1304 998L1357 910L1408 888L1423 903L1479 864L1510 923L1486 946L1527 969L1491 1010Z','#213844','#040b1a',1433,987,1362,908],
    ['M1479 870L1504 842L1540 818L1607 780L1627 879L1522 927L1495 898Z','#223849','#030a14',1588,911,1512,845],
    ['M1376 912L1399 856L1465 828L1498 862L1477 875L1467 872L1416 913Z','#364d55','#071623',1451,893,1415,845],
    ['M1470 828L1481 793L1502 782L1548 764L1560 814L1547 824L1497 859Z','#263e47','#06101c',1544,838,1484,795],
    ['M1553 814L1548 764L1610 732L1619 779Z','#273c49','#071622',1596,796,1560,746]
  ])facet(d,x,y,u,v,hi,lo,256,7,24,3);
  P('M1290 1018L1322 945L1341 930L1358 918L1367 893L1385 886L1399 854L1414 864L1444 883L1429 928L1441 979L1440 1021Z',
    G(1345,925,1420,957,'#142d39','#0a1725','#07111f'),ink,2.4);
  P('M1354 921L1389 860L1469 818L1490 829L1435 873L1413 876L1387 898L1365 925Z',
    G(1387,880,1403,897,'#3a525c','#1d323d','#0e222f'),ink,2);
  S('M1490 828L1469 819L1403 852L1387 864L1378 882L1367 894L1357 920M1536 771L1481 793L1469 821M1544 770L1593 741','#71969d',2.4);
  S('M1442 877L1428 904L1439 954M1380 924L1390 948L1394 973L1390 994M1422 869L1431 893L1452 883L1464 874M1498 857L1537 832L1541 805','#5b777a',1.4);
  for(const [x,y,w,h] of [[1382,879,15,37],[1434,840,16,34],[1456,829,12,14],[1483,792,11,45],[1571,757,16,39]])salt(x,y,w,h,.64);
  // Under the slabs the tide runs around two exposed stones.
  P('M1210 1014L1238 963L1289 932L1307 939L1356 921L1382 936L1372 990L1392 1007Z','#06111e',ink,2.6);
  P('M1244 967L1293 938L1311 944L1358 923L1374 934L1354 946L1318 952L1284 979Z','#1b303a');
  S('M1232 969L1292 936L1310 941L1359 924L1378 935M1287 978L1320 956L1365 942','#52737c',1.9);
  for(let i=0;i<124;i++){
    const x=r(1125,1397),y=1009-.57*(x-1149)+r(-26,38);
    if(x>1271&&y>937)continue;
    S(line(x,y,'q20 -2 39 2t31 3'),pick(['#65899585','#4c748594','#1e384ca2','#0c192ba5']),r(.5,2.3));
  }
}
function shackle(x,y,a,k=1,edge=false){
  group(()=>{
    const d=edge?'M-17 1Q-19-7-8-7L10-6Q21-5 17 2Q16 6 6 5H-11Q-16 5-17 1Z':
      'M-16 0Q-16-10-6-10L10-10Q19-9 19 1Q18 10 10 10H-7Q-15 9-16 0Z';
    S(d,'#040c15',11.5);S(d,'#263742',7);
    S(d,G(-8,-9,-7,11,'#627c80','#314553','#1d2b37','#0f1b28','#253443'),5);
    S(edge?'M-15 0Q-13-6-8-6L4-6M11-5Q17-5 18-1':'M-14-2Q-13-10-4-10L3-10M11-9Q17-7 18-2','#95a7a48a',1.5);
    for(let i=0;i<9;i++){
      const a=r(-12,10),b=r(-2.2,1.2)-(edge?5:10);
      L(a,b,a+r(.5,3),b+r(-2,1),pick(['#856348ab','#a57d4892','#171e2b9e']),r(.4,2));
    }
  },x,y,a,k,k*(edge ? .73 : 1));
}
function mooring(){
  const jetty='M-11 735L144 697L279 748L381 745L446 766L534 819L548 835L560 913L442 1007L-15 1018Z';
  P(jetty,G(136,742,156,983,'#102637','#050e19','#030915'),ink,2.7);
  P('M-16 781L176 698L279 724L416 756L528 813L287 907L-32 890Z',
    G(431,758,278,909,'#2c424a','#132735','#0a1823','#081320'),ink,2.7);
  const pierSegments=[
    'M-65 799L130 721L183 743L-3 848Z',
    'M-3 860L195 741L244 762L85 856L36 881L-4 874Z',
    'M69 877L163 819L257 764L295 769L309 783L126 890Z',
    'M151 891L311 789L361 800L377 817L231 895Z',
    'M249 894L386 817L430 831L425 848L313 901Z',
    'M344 900L428 851L423 848L470 856L409 911Z'
  ];
  for(const d of pierSegments)facet(d,157,830,341,772,'#1c303a','#071320',231,20,-7,1.3);
  const face='M-28 831L181 866L344 893L539 817L572 890L463 951L396 1024L-29 1028Z';
  P(face,G(356,879,388,1011,'#0e2031','#07101d','#040b14'),ink,2.8);
  hatch(face,[-21,811,580,967],1587,'#40586558',.7,51,1.3);
  P('M339 914L345 894L531 811L555 830L556 867L537 879L512 889L501 910L383 970L338 961Z',G(443,863,492,921,'#203748','#091423','#081424'),ink,2.5);
  S('M385 874L522 815L536 816L551 834M429 871L513 834L538 837M172 866L335 891L363 877','#506973',1.9);
  for(const [x,y,w,h] of [[415,861,29,53],[504,828,13,22],[536,823,8,47],[346,893,17,44]])salt(x,y,w,h,.67);
  // A bleached mooring stump, split by an iron retaining strap.
  const post='M192 755L191 601L206 585L239 584L246 565L272 573L286 592L309 596L327 610L338 836L323 854L239 869L202 846Z';
  P(post,G(193,635,320,603,'#040b16','#0d1a26','#22323e','#192837','#142230','#304352'),ink,4.7);
  hatch(post,[191,574,336,843],778,'#06101eb3',3,63,2.1);
  hatch(post,[252,573,317,844],478,'#86969844',2,45,1.5);
  P('M192 602L203 585L237 584L247 566L244 601L283 589L309 594L325 606L316 623L286 621L282 627L232 627Z',
    G(193,605,286,575,'#172735','#344852','#395462'),ink,2.8);
  S('M249 565L269 575L281 591L309 595L327 609L325 652M246 571L239 591L206 596L202 602M277 623L256 650L258 711L249 721L254 754','#63838b',1.3);
  S('M299 598L259 611L224 600M281 599L254 606M290 601L258 618L236 613M315 603L285 617','#0b1c2b',1.46);
  const strap='M191 654Q263 680 327 638L335 676Q283 715 193 695Z';
  P(strap,G(206,655,331,648,'#08101d','#1b2734','#313e44','#495154','#1c2e38','#536a72'),ink,4.6);
  S('M198 658Q265 679 326 641M324 678Q281 706 218 697','#7f8989',1.7);
  for(const [x,y] of [[220,680],[263,682],[314,669]])boss(x,y,6);
  salt(329,646,14,92,.88);salt(296,655,12,31,.64);salt(286,625,27,22,.55);
  E(323,703,20,16,'#11212c',ink,4,.2);
  E(328,704,18,27,null,'#030c16',14,-.27);
  E(328,704,18,27,null,'#314450',7.4,-.27);
  S('M311 693Q315 665 338 680L346 696','#687f80',1.65);
  // Slack through staggered links, then lost below the nearest two ripples.
  let t=0;
  for(let i=0;i<17;i++){
    const y=712+t*.23+.00072*t*t;
    const k=1.08-t*.00089,theta=atan2(.23+.00144*t,1);
    shackle(351+t,y,theta,k,i%2===0);
    t+=k*26*cos(theta);
  }
  for(let i=0;i<102;i++){
    const a=658+r(-78,49),v=r(882,936)+.34*(a-666);
    S(line(a,v,'q19 -2 43 2'),pick(['#416778ab','#668ca087','#182e40ef','#0b1c2bbb','#0a182ada']),r(.55,2.24));
  }
  wash(302,851,512,344,'#020812ab',-.52);
  B(-1,294,641,732,G(127,720,562,682,'#020713a3','#050c1698','#08112300'));
}

// The two travellers are deliberately small: the high gate must tower
// above them. Sera is on the forward thwart facing astern; the two blades
// have just touched the water after the pause. Kaylen is seen from behind.
function skiff(){
  wash(942,715,122,48,'#9cc5d369',-.12);
  wash(943,777,141,39,'#030913ee');
  for(let i=0;i<99;i++){
    const a=933+r(-74,65),y=r(761,821),d=r(6,47);
    S(line(a,y,'q21 -2 '+d+' '+r(-1,4)),pick(['#030d17e6','#182f4197','#030c19db','#9564333e']),r(.7,3.8));
  }
  for(const [d,stroke,w] of [
    ['M760 787Q830 762 874 762Q789 778 738 807M991 751Q1042 753 1090 775L1123 780M1081 766L1179 789L1241 812','#5f8792',2.2],
    ['M853 768Q913 770 945 784Q972 776 1044 777M799 798Q868 783 923 807Q1017 787 1107 799','#5f8a9b',2.1],
    ['M853 779Q888 770 914 785M954 767Q1021 761 1081 772Q1140 792 1163 789M737 815Q821 797 868 807','#a2c6c6',1.45],
    ['M818 798Q868 774 896 791Q958 808 1004 796M1015 796L1125 803M853 828Q892 815 928 828Q976 812 1098 830','#0a1c2a',6],
    ['M772 799L812 784L838 786M805 822Q857 807 885 820M939 812Q997 793 1073 809L1149 821M1166 809L1195 818','#648996',1.4]
  ])S(d,stroke,w);
  // Clinker-built boat: the far stem turns toward the bronze mouth.
  P('M873 706Q944 735 992 691L1001 684Q997 721 966 751L897 748Z',
    G(928,693,939,737,'#66584c','#24262c','#090e1b'),ink,3.2);
  S('M873 707Q939 738 995 690L1002 683L997 701M986 707Q944 733 895 721','#9f9072',1.8);
  L(990,689,1004,680,ink,3.2);L(991,688,1002,680,'#b4b198',1.3);
  P('M881 723L982 711L976 718L886 731Z','#595248',ink,2.4);
  // Sera over the starboard oar.
  P('M941 726L945 704L951 690L960 686L969 692L975 709L968 724Z',
    G(946,686,969,718,'#364c6e','#162440','#0e1930'),ink,2.5);
  S('M942 713L948 695L956 689M962 688L969 693L973 705','#acbfc1',1.2);
  S('M946 711L958 694L968 709M945 706L951 695L959 698L967 695L973 706','#958464',1.15);
  P('M950 681Q950 668 962 671Q971 675 966 688L959 694L954 690Z',
    G(951,685,967,680,'#ab9a84','#ceb296','#735449'),ink,1.9);
  P('M949 690Q945 670 958 668Q965 667 969 674L971 690L968 697L965 684L962 674L952 681L954 687Z','#132132',ink,1.7);
  S('M946 684Q944 670 956 668L965 669L969 676M950 685L950 679L962 671M965 673L968 684L969 693','#bacaca',1.4);
  S('M952 682L956 682M961 681L964 681M958 684L957 687L959 687M958 690L961 689','#2b1d1b',.96);
  S('M970 690Q977 695 970 704Q968 707 975 714','#061221',4.8);
  for(let j=0;j<6;j++)L(970+sin(j)*2,690+3.3*j,972+sin(j)*2,692+3.3*j,'#b9c9c4',1.45);
  // Oars both belong to the same bench. Highlights on the wet blades
  // face the nearest fire; the virtual waterline cuts across their tips.
  for(const [d,p,shine] of [
    ['M959 705L843 744','M876 730L855 734L820 746L820 751L847 749L873 737Z','M873 731L854 735L820 747M850 740L827 748'],
    ['M956 704L1064 734','M1026 721L1058 727L1087 741L1081 745L1063 741L1026 727Z','M1029 722L1054 727L1087 741M1058 731L1080 740']
  ]){
    S(d,ink,5.6);S(d,'#60503f',3);group(()=>S(d,'#c6af7c',1),0,-1.2);
    P(p,G(944,727,945,747,'#6a5744','#261b1a','#0d1728'),ink,2);
    S(shine,'#e1bd81',1.26);
  }
  P('M948 693Q944 694 938 707L950 712L955 705L945 704Z',
    '#202b45',ink,1.45);
  P('M967 692L976 704L965 709L961 706L970 701Z','#2e3955',ink,1.4);
  P('M949 707L953 703L959 707L954 710Z M961 706L963 703L968 707L965 709Z','#b48a67',ink,1.1);
  // Kaylen. The knight's tall dark collar is interrupted by his old mantle.
  P('M889 733L891 704L906 692L921 688L936 698L944 713L941 741Z',
    G(892,698,935,736,'#513a2e','#2f2725','#16222b','#071321'),ink,3.4);
  P('M890 701Q895 691 906 694L911 701L900 712L888 711Z M923 695Q938 691 944 705L942 712L929 710Z',
    G(907,693,913,710,'#c3a16f','#755937','#3e3127','#171b20'),ink,1.95);
  S('M889 710Q888 696 900 694L907 695M929 694Q941 694 944 706M930 700L941 705M895 703L902 699','#b1b19b',1.4);
  P('M895 694L908 690L926 691L931 708L940 740L900 735L888 731L901 707Z',
    G(900,708,933,716,'#493528','#2b2323','#4c362b','#231c1e','#19181f'),ink,1.5);
  S('M904 698L913 703L925 699M907 702L900 721L897 729M920 706L925 722M918 702L909 726L918 717','#856148',1.28);
  S('M915 697L908 711L904 731M923 702L931 726M920 709L914 730','#0a1120',2);
  P('M905 689L904 681L901 679L904 675L907 668L911 667L912 664L919 665L924 663L924 667L931 671L929 680L926 681L925 690L919 696L908 694Z',
    G(904,666,913,692,'#2b3541','#101926','#08121d'),ink,1.8);
  S('M902 680L904 674L908 669L913 665L919 666L923 664M926 669L931 672L929 681M907 686L916 691L926 685','#b2b9ae',1.28);
  S('M909 669L907 677M918 665L916 673L911 677M925 668L923 677L919 684','#475463',1.15);
  S('M890 703L885 724M943 709L945 729',ink,5);
  S('M887 708L884 724M945 715L947 720','#92978a',1.2);
  const hull='M864 715L880 720Q929 739 989 714L997 707Q987 742 956 763L891 764Q875 753 864 715Z';
  P(hull,G(926,716,927,765,'#716052','#332b27','#141e28','#08121e'),ink,3.7);
  S('M865 715Q915 746 997 708M868 723Q933 750 991 717M876 737Q934 754 980 735M883 750Q923 763 965 750',ink,2.6);
  S('M866 716Q928 743 996 708M871 728Q903 741 945 737M972 729L987 722M879 742Q910 751 940 748M945 757L966 751','#9e886a',1.29);
  P('M910 730L921 728L926 763H915Z','#28323a',ink,2);
  S('M918 731L922 762M867 717L876 721M958 721L979 717L995 708','#d0b998',1.27);
  boss(917,738,1.7);boss(919,752,1.35);
  for(const [x,y,w] of [[884,763,32],[965,760,28],[825,750,25],[1080,745,22]]){
    highlights(x,y,49,6,w);
    S(line(x-w,y,'q16 4 41 1t30 -4'),'#a6c8c0',1.6);
    for(let i=0;i<12;i++){
      const u=x+r(-w*.8,w*.8),v=y-r(1,11);
      E(u,v,r(.35,1.36),r(.4,1.63),'#c1d9cfb8');
    }
  }
  S('M874 764Q911 770 957 764L991 758M850 773L902 777M960 772Q1007 763 1030 773','#7ea3af',1.74);
  S('M899 770L940 771M961 766L977 764M890 776L910 777','#d2dac9',1.1);
}

function paint(){
  c.scale(z,z);
  farBank();
  roof();
  shore();
  mooring();
  skiff();
  finish('cover_vaelen',.64);
}
paint();
