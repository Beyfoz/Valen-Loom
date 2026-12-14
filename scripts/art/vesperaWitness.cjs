/*
 * «Свидетель» / The four-hundred-and-first step, 23:10
 * An original gouache and pen plate for Vespera chapter III. Run locally:
 * node scripts/art/vesperaWitness.cjs   (@napi-rs/canvas, no external assets).
 *
 * The witness is a watchmaker's helper, not a soldier. Four hands handle a
 * single folded service tape. Its blind seal belongs at (880, 470) on the
 * 1600 × 1000 print, also the point registered to vesp_seal_imprint in game.
 * Do not give the inspector the signed strip before he actually gets it or
 * expose the inventor's cylinder and Vivienne's hidden tube in this chapter.
 */
const {c,P,S,L,E,B,G,R,group,clip,brush,hatch,wash,r,pick,finish} =
  require('./ink.cjs')(0x401b47,2);
const {PI,sin,cos,hypot,atan2}=Math;
const period=2*PI, ink='#171823', pitch='#100f19', red='#42212a', cream='#ffe59f';
const copper=['#42242b','#ab5634','#f39e53','#ffdd8a','#a25233','#61282c','#3d2531','#865239','#4b2a2a'];
const wrought=['#1b202b','#35444c','#537373','#aea786','#4a554f','#233139','#141d2a','#214042','#815442'];
const gilt=['#30202b','#875129','#ebb35c','#ffebb1','#b37539','#46252a','#975c37','#d79448','#312130'];
const Cu=(x,y,u,v)=>G(x,y,u,v,...copper);
const Fe=(x,y,u,v)=>G(x,y,u,v,...wrought);
const Au=(x,y,u,v)=>G(x,y,u,v,...gilt);
const round=(x,y,z,fill,edge,w)=>E(x,y,z,z,fill,edge,w);
function arc(x,y,z,a,b,col,w=1){
  c.beginPath();c.arc(x,y,z,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function rivet(x,y,d,slot=false){
  round(x,y,d,R(x-d*.37,y-d*.57,d*1.6,'#ffe491','#b47940','#46242a'),pitch,Math.max(d*.28,.6));
  if(slot)L(x-d*.56,y+d*.37,x+d*.56,y-d*.37,'#442329',Math.max(d*.36,.8));
}
function joint(x,y,d,n,paint=Cu){
  round(x,y,d,paint(x-.67*d,y-.7*d,x+.7*d,y+.6*d),pitch,Math.max(d*.083,1.3));
  round(x,y,d*.8,null,red,Math.max(d*.06,.84));
  round(x,y,d*.68,'#232431','#b47542',Math.max(d*.05,.9));
  round(x,y,d*.48,paint(x-d*.39,y-d*.33,x+d*.43,y+d*.3),ink,Math.max(d*.075,1));
  for(let i=0;i<n;i++)rivet(x+cos(period*i/n)*d*.85,y+sin(period*i/n)*d*.85,d*.08);
  rivet(x,y,d*.23,true);
}
function channel(x,y,w,h,top,under){
  B(x,y,w,h,under);
  B(x+2,y+2,w-4,h-4,top);
  L(x+1.5,y+1.5,x+w-1.5,y+1.5,'#deb67583',1.45);
}
function wear(surface,[x1,y1,x2,y2],n){
  // Patches of verdigris break specifically along the seams and panel edges.
  clip(surface,()=>{
    for(let i=0;i<n;i++){
      const x=r(x1,x2),y=r(y1,y2),s=r(.38,2.4);
      group(()=>{
        P('M-3 -1L0 -2L1 0L6 -3L2 1L4 2L-2 2L-1 0Z',
          pick(['#29777755','#5388754e','#77382932','#161c2839','#ffd88730']));
        L(-4,1,-1,2,'#ffd57f48',.56);
      },x,y,r(-.5,.5),s);
    }
  });
}
function upperGallery(){
  // Long cold aisle seen through a three-storey well. Its high windows
  // are lit by the gas-lit glasshouses opposite, not a second moon.
  B(0,0,1600,1000,G(0,0,0,1000,[0,'#1c2a35'],[.32,'#416261'],[.49,'#6d7565'],[.68,'#32383c'],[1,'#141922']));
  for(const [x,w,k] of [[-67,215,-1],[156,166,-1],[328,119,1],[453,88,1]]){
    const y=12+(x+6)*.18;
    const channel='M'+x+' 493V'+(y+66)+'q'+w*.06+' -71 '+w*.5+' -100q'+w*.44+' 30 '+w*.5+' 104V469Z';
    P(channel,G(52,-40,229,413,'#4c6875','#9eb7af','#d8cc99','#8d9784','#597776'),ink,6);
    clip(channel,()=>{
      for(let j=0;j<5;j++){
        const xx=x+w*(j+.5)/5;
        L(xx,-15,xx,488,'#233c44',3);
        L(xx+1,-25,xx+1,489,'#e1d09e',.86);
      }
      for(let j=0;j<9;j++){
        const yy=72+j*56;
        L(x,yy,x+w,yy+w*.12,'#233a42',3.3);
      }
      for(let j=0;j<250;j++){
        const xx=r(x,x+w), yy=r(-29,473);
        L(xx,yy,xx-.21*r(4,23),yy+r(8,31),pick(['#b9d4c653','#546c7144','#c8c9a949']),r(.7,1.4));
      }
      P('M'+x+' 391l'+.24*w+' -88l'+.22*w+' 30l'+.22*w+' -41l'+.32*w+' 51v201h-'+w+'Z','#35505594');
      S('M'+x+' '+(y+174)+'q0 -88 '+w*.5+' -109q'+w*.5+' 26 '+w*.49+' 109','#32474a',6);
      P('M'+(x+w*.5)+' '+(y+1)+'l18 42l-18 17l-18 -14Z','#ba9155ae','#32474a',3);
    });
    S(channel,'#21333a',8.4);
    B(x-9,0,15,488,Fe(x-9,100,x+5,95));
  }
  for(const [x,y,w] of [[-10,46,576],[0,384,534],[80,458,547]]){
    L(x,y,x+w,y+35,'#19202a',16);
    L(x,y-5,x+w,y+30,'#8f805c',3.4);
    for(let j=0;j<15;j++){
      const xx=x+w*j/15,yy=y+j*35/15;
      L(xx,yy-43,xx,yy,'#111f2a',3.6);
      rivet(xx,yy-39,2.4);
    }
    L(x,y-42,x+w,y-7,'#16242e',5.7);
    L(x,y-43,x+w,y-8,'#b09866',1.45);
  }
  wash(236,215,342,274,'#c7d7ac4e');
  B(0,0,552,563,G(0,0,485,3,'#092635a8','#29453d14','#d9be6513','#081e29c3'));
}
function greatPendulum(){
  // In the next chapter this mass is visible from ABOVE and farther away.
  // Keep the twelve darts and blue glass set in its boss consistent.
  group(()=>{
    const stem=P('M-39 -343H34L29 -88H-35Z',Au(-38,-112,35,-112),pitch,3.8);
    wear(stem,[-30,-343,28,-96],67);
    B(-16,-340,30,219,'#201e2a');
    S('M-9 -326L-6 -126L6 -128L7 -331','#ca954f',3.5);
    for(const y of [-237,-224,-148,-139]){
      B(-40,y,80,14,Au(-38,y,39,y));
      L(-40,y,40,y,'#b4844d',1.7);
      L(-40,y+14,40,y+14,pitch,3);
    }
    E(12,2,122,133,G(-65,-57,94,12,'#875035','#4d2e30','#312531'),pitch,4);
    group(()=>{
      round(0,0,130,G(-75,-105,47,105,'#efca75','#61442b','#744026','#d28e4b','#452c2d'),pitch,4.2);
      round(0,0,121,Au(-109,-44,93,42),red,3);
      round(0,0,114,null,'#43242d',3);
      round(0,0,105,R(25,-50,154,'#fbd678','#d98b42','#884629','#492730'),red,4);
      for(let j=0;j<12;j++)group(()=>{
        P('M-16 -96Q-8 -86 0 -49Q12 -89 17 -96L0 -90Z','#81402b','#46282b',1.6);
        S('M-15 -96L0 -52L10 -83','#e2a152',1.95);
        rivet(0,-119,3.9);
      },0,0,period*j/12);
      for(let i=0;i<34;i++){
        const a=r(0,period),d=r(52,104);
        arc(0,0,d,a,a+r(.09,.83),pick(['#dc904852','#58332467','#ffd47050']),r(.6,1.77));
      }
      round(0,0,50,G(-37,-34,29,25,'#46302e','#b5753a','#4d3332'),red,3.1);
      round(0,0,42,Au(-34,16,24,-24),pitch,2.66);
      round(0,0,30,R(10,-16,49,'#6c9e8e','#27515a','#121e2c'),pitch,3);
      S('M-6 -19Q12 -23 19 -10M22 -3L22 4','#cbd3a9',3.2);
      arc(0,0,126,4.52,5.32,'#ffeaaa',3);
      arc(0,0,108,3.58,4.86,'#fff0ae',3.2);
    },-6,0,0,.92,1);
  },202,236,-.14,.91);
  wash(180,246,228,303,'#72a7a446');
  wash(300,94,149,244,'#ffe79947');
}
function portcullis(){
  const gate='M479 674V358Q476 85 854 1Q1206 74 1197 367V680Z';
  P(gate,G(660,35,670,572,'#1e2d38','#406560','#8ea291','#788472','#284347'),pitch,13);
  clip(gate,()=>{
    for(let j=0;j<7;j++){
      const x=522+j*100;
      P('M'+x+' 514V288Q'+x+' 236 '+(x+47)+' 199Q'+(x+93)+' 231 '+(x+93)+' 286V511Z',
        G(607,151,603,505,'#5f867f','#e9d29b','#658887'),ink,4.6);
      L(x+45,207,x+45,500,'#3f5c59',3.7);
      L(x,322,x+95,322,'#536562',4.4);
    }
    S('M483 384Q841 346 1188 388M488 438Q837 400 1196 434','#1c3239',9);
    for(let j=0;j<29;j++){
      const x=503+j*25;
      L(x,383,x,428,'#243945',4);
    }
    for(let i=0;i<6;i++) {
      const w=194+i*24,h=358+i*7;
      S('M'+(853-w)+' 327Q'+(852-w)+' '+(415-h)+' 854 '+(335-h)+'Q'+(852+w)+' '+(411-h)+' '+(853+w)+' 326',
        i%2?'#536965':'#23344a',i%2?7:4);
    }
    wash(851,255,339,283,'#cfbe8174');
    // Closed grille, before the papers have been surrendered.
    for(let i=0;i<15;i++){
      const x=485+i*51;
      B(x,0,14,619,Fe(x,45,x+14,41));
      L(x+1,2,x+1,626,'#181725',3.6);
      for(const y of [142,312,478,534]){
        B(x-4,y,23,11,Au(x-4,y,x+19,y));
        rivet(x+7,y+5.4,3);
      }
      if(i<14){
        const y=109+Math.abs(7-i)*7;
        S('M'+(x+14)+' '+(y+107)+'v-48q3 -37 18 -53q18 16 19 53v52','#162b34',5.4);
        S('M'+(x+15)+' '+(y+72)+'q12 -23 19 -11q4 13 -7 11q-5 -2 -1 -5','#273e42',3);
        P('M'+(x+31)+' '+(y+4)+'l5 -12l-6 -13l-6 13Z','#876437',pitch,2);
      }
    }
    for(const y of [91,291,504,564]){
      B(458,y,821,18,G(500,y,500,y+18,'#c19f65','#563b34','#202634','#1a2636'));
      for(let j=0;j<17;j++)rivet(493+j*51,y+7,3.5);
    }
    wash(758,210,302,203,'#7aa2994e');
    wash(1046,407,202,212,'#faca7155');
  });
  // Individual masonry voussoirs framed by layered iron mouldings.
  const path='M402 636V348Q398 -26 857 -97Q1261 -17 1273 331V646H1195V340Q1188 93 852 7Q480 99 478 351V636Z';
  const rock=P(path,G(403,132,1242,267,'#263944','#625d50','#192b36','#5c6e67','#29343c','#7d694d','#2b3941'),pitch,6.6);
  hatch(rock,[412,0,1276,624],610,'#111d2664',-15,13,1.4);
  clip(path,()=>{
    for(let i=0;i<34;i++){
      const a=PI+(PI*i/33);
      L(845,324,845+528*cos(a),324+516*sin(a),'#181f2c',5);
      L(845,329,845+523*cos(a),329+515*sin(a),'#968665',1.45);
    }
  });
  for(const [d,w,col] of [[0,14,'#14212e'],[-12,9,'#87633f'],[-21,3.7,'#c89b5d'],[-38,14,'#1d2831'],[-54,12,'#56645a'],[-68,8,'#17202b']]){
    S('M'+(479+d)+' 594V339Q'+(474+d)+' '+(89+d)+' 853 '+(5+d)+'Q'+(1191-d)+' '+(89+d)+' '+(1197-d)+' 345V592',col,w);
  }
}
function pillar(x,rev){
  group(()=>{
    const metal=G(-48,0,48,3,'#1c2736','#505b53','#69644f','#212938','#161e28','#465955','#30393b');
    const pillar=P('M-38 -31H41L34 97H49V148L38 166L42 517L56 536L66 625H-72L-65 550L-45 514L-41 163L-55 129V88L-33 86Z',metal,pitch,3.9);
    for(let i=-2;i<=2;i++){
      const x=i*15;
      B(x-5,145,11,390,Fe(x-5,147,x+6,150));
      L(x+2,166,x+2,514,'#b2ae8960',1.5);
    }
    hatch(pillar,[-35,3,41,521],171,'#16162244',1,27,1.43);
    for(const y of [50,70,89,113,151,350,505,523,541]){
      const w=y>490?59:49;
      channel(-w,y,2*w,12,Cu(-w,y,w,y),pitch);
      rivet(-31,y+6,3);rivet(30,y+6,3);
    }
    P('M-41 102Q-14 112 0 125Q27 103 41 110L20 148L0 169L-30 138Z',Au(-37,118,27,146),ink,2.8);
    S('M-36 110L-14 129L0 156L13 129L30 117M-27 116Q-30 135 0 148','#30232c',2);
    joint(0,113,18,6);
    for(const v of [-1,1]) {
      P('M'+(v*39)+' 480Q'+(v*23)+' 447 '+(v*29)+' 421L'+(v*42)+' 386L'+(v*49)+' 487Z','#73523b',pitch,2);
    }
  },x,0,0,rev,1);
}
function records(){
  // Side elevation of the archives: panelling, index drawers and a small
  // counterweighted parcel lift. Nothing in the drawer labels is readable.
  B(1166,0,434,712,G(1286,0,1543,451,'#26313b','#5b4130','#251e2b'));
  P('M1160 107L1600 -39V622L1160 545Z','#14212b',pitch,6);
  for(let j=0;j<4;j++){
    const x=1213+j*118;
    for(let i=0;i<12;i++){
      const y=143+i*34-j*26;
      const dh=-18+i*1.7;
      const shape=brush([[x,y],[x+109,y+dh],[x+110,y+29+dh],[x,y+30]],G(x,y,x+113,y+16,'#342331','#79513b','#42282b'),pitch,2.7);
      S('M'+(x+4)+' '+(y+5)+'l98 '+dh+'v20','#ac6b3b',1.4);
      for(let k=0;k<4;k++){
        const u=r(.1,.71),v=r(7,22);
        L(x+u*100,y+v+dh*u,x+(u+.21)*100,y+v+dh*(u+.21),'#27182167',1.3);
      }
      channel(x+37,y+5+dh*.45,35,14,'#b58e56',pitch);
      P('M'+(x+41)+' '+(y+14+dh*.45)+'h23l-2 5h-20Z','#43282b',pitch,1.8);
      S('M'+(x+36)+' '+(y+16+dh*.45)+'q15 18 32 0','#977545',3.2);
    }
    B(x-6,37,8,537,Cu(x-6,122,x+2,121));
  }
  S('M1198 147L1600 9M1185 98L1620 -58M1233 555L1600 612','#100f1e',13);
  S('M1198 141L1607 1M1198 91L1628 -64M1233 549L1600 606','#9e7246',4);
  B(1446,0,174,666,Fe(1440,146,1650,149));
  P('M1461 109L1576 61V507L1458 489Z','#151824',pitch,4);
  for(const x of [1472,1508,1549,1560])L(x,102,x,492,'#806144',3.4);
  channel(1469,316,102,112,Cu(1467,323,1572,338),pitch);
  channel(1479,328,84,66,'#101722',pitch);
  P('M1480 370L1556 356L1559 385L1482 388Z','#544037',pitch,2.4);
  for(let i=0;i<6;i++)L(1485,365+i*3,1558,356+i*3,i%2?'#714533':'#cb955c',2);
  joint(1511,157,48,9,Fe);
  S('M1464 332L1466 153Q1477 92 1525 126L1568 171V319','#101420',7);
  S('M1467 332L1469 153Q1480 92 1528 126L1570 171V319','#ac7c42',1.7);
  B(1186,0,414,670,G(1253,98,1600,129,'#1a1b288a','#21122228','#1214228f'));
}
function stairs(){
  const stairRows=[[479,567,428,34],[430,611,362,49],[366,679,262,68],[269,776,89,91],[126,900,-125,141]];
  for(let j=0;j<stairRows.length;j++){
    const [x,y,front,height]=stairRows[j];
    const center=856;
    const top=brush([[x,y-27],[center*2-x,y-27],[center*2-front,y],[front,y]],
      G(431,y,1299,y,'#334044','#7f7357','#625345','#7f6a4e','#414049'),pitch,2.5);
    clip(top,()=>{
      for(let i=0;i<126;i++){
        const px=r(107,1490),py=r(y-24,y-1);
        L(px,py,px+r(5,63),py,r()>.48?'#121b264d':'#e7c68e4d',r(.3,1.57));
      }
    });
    const panel='M'+front+' '+y+'H'+(center*2-front)+'V'+(y+height)+'H'+front+'Z';
    P(panel,G(846,y,846,y+height,'#171722','#3d3b39','#4e4b43','#2a3035'),pitch,2.8);
    hatch(panel,[front,y,1599,y+height],213,'#81806b38',12,4,1.28);
    L(front,y,center*2-front,y,'#dda965',4);
    L(front,y+3,center*2-front,y+3,'#6e5038',4.3);
    L(front,y+9,center*2-front,y+9,'#100e1a',4.2);
    for(let i=0;i<9;i++){
      const xx=front+i*(center-front)/4;
      L(xx,y+9,xx,y+height,'#221f2a',3);
      rivet(xx+11,y+17,2.3);
    }
    const l=636-j*67,rr=1076+j*67;
    brush([[l+11,y-22],[rr-11,y-22],[rr,y],[l,y]],G(l,y,rr,y,'#521f2e','#9f4b39','#762b31','#501e2c'));
    B(l,y,rr-l,height,G(l,y,rr,y,'#321d2b','#643033','#401d29','#58292f','#271825'));
    for(const xx of [l+8,rr-8]){
      L(xx,y,xx,y+height,'#9f693f',3.3);
      L(xx+3,y,xx+3,y+height,'#46222c',1.8);
    }
    L(l+6,y,rr-7,y,'#be7147',2);
    L(l+3,y+5,rr-2,y+5,'#351a23',4);
    for(let i=0;i<24;i++){
      const a=r(l+4,rr-11);
      L(a,y+2,a+r(-4,3),y+height,pick(['#e294592b','#160e1b45']),r(.3,1.59));
    }
  }
  wash(842,572,343,94,'#11101ce0');
  wash(893,733,377,86,'#18121e78');
}
function theHall(){
  upperGallery();
  greatPendulum();
  records();
  portcullis();
  pillar(420,1);
  pillar(1265,-1);
  stairs();
}

function hangingLight(){
  // Wall bracket, reflector and lift line. The one pool of gaslight falls
  // across the paper, not the middle of the officer's face.
  S('M1490 109L1383 144Q1320 167 1333 232',pitch,13);
  S('M1489 107L1383 142Q1320 165 1333 231','#9a6d3f',4.6);
  S('M1474 195L1400 199Q1366 200 1372 176Q1377 158 1391 166Q1405 177 1385 183',
    '#1e1e2a',7.4);
  S('M1474 193L1400 196Q1367 197 1373 175Q1378 156 1391 164Q1406 175 1385 181',
    '#926441',1.8);
  joint(1485,111,14,6);
  for(const [x,y] of [[1334,202],[1334,216]])channel(x-11,y,22,10,Cu(x-9,y,x+12,y),ink);
  wash(1301,298,264,248,'#eca33929');
  wash(1307,273,132,142,'#fa9e444d');
  group(()=>{
    P('M-16 -23H14L21 -10L41 6L53 15H-52Q-33 -3 -20 -6Z',
      G(-52,0,48,1,'#39302c','#ac7336','#f3c36b','#68362c','#2b1f2c'),pitch,3);
    P('M-36 13L-21 75L-6 87L18 76L35 13Z',
      G(-32,50,31,53,'#884526','#ffce5e','#fff2ab','#de8242','#693122'),pitch,3.8);
    E(0,19,51,9,G(-46,16,43,17,'#27242d','#693d2d','#ba8f56','#281f2d'),pitch,2.4);
    for(const [x,u] of [[-33,-20],[-16,-8],[13,7],[32,19]])L(x,22,u,78,'#5b3325',3);
    E(-2,74,23,6,Au(-27,66,21,76),pitch,2.1);
    round(-2,84,6,'#562b2b',ink,2.3);
    wash(-2,50,66,65,'#ffb73aaf');
    wash(-4,49,32,31,'#fffac7d4');
    E(-4,49,6,17,'#fff8c9');
    S('M-26 24L-16 67M17 25L11 66','#ffe8a3',2.2);
  },1331,238,.411,1.07);
  // A fan of warm light through airborne dust, held to the right of frame.
  P('M1298 272L1331 292L1113 662L563 535Z',
    G(913,494,1321,281,'#ffbf4904','#ffe2821e','#fff79e50'));
  wash(1133,393,348,159,'#e6b95938',-.41);
  wash(1298,274,148,131,'#ffb64627');
}
function banisters(){
  for(const side of [-1,1])group(()=>{
    const rail=P('M-16 755L-11 677L362 423L421 450L419 512L0 880Z',
      G(152,496,278,689,'#191c2b','#434442','#171722','#3d3635','#131926'),pitch,5);
    hatch(rail,[-3,445,395,842],134,'#9b795944',23,-17,1.6);
    S('M-38 738L389 435M-36 785L410 453M-24 841L397 499',pitch,10);
    S('M-40 727L389 428M-33 777L410 448M-29 835L397 492','#b68446',3.8);
    for(let i=0;i<5;i++){
      const x=22+79*i, y=710-i*57;
      P('M'+x+' '+y+'l10 -8l-1 -48l14 -28l-18 -26l6 -25l-26 9l-4 23l12 22l-5 24Z',
        Fe(x-12,y,x+14,y),pitch,2.6);
      rivet(x+8,y-60,4.7);
    }
    S('M-72 626L381 316',pitch,21);S('M-72 624L381 314','#865638',10);
    S('M-73 620L380 310','#dca967',2.5);
    group(()=>{
      P('M-33 0H29L26 40L28 137L40 157V198H-39V158L-29 146Z',
        Fe(-39,0,35,0),pitch,3.9);
      for(const y of [5,13,113,124,145])channel(-32,y,66,11,Au(-35,y,36,y),pitch);
      round(0,-26,32,Cu(-25,-26,27,-26),pitch,3.4);
      E(0,-21,23,27,R(7,-36,36,'#c9b17e','#326366','#182d3b'),pitch,2.75);
      S('M-9 -38Q-4 -46 7 -39','#ffe2a8',2.1);
    },374,325,0,.91);
  },side<0?-2:1640,65,0,-side,1);
  // Pale steam in the well opposite the main lamp.
  for(let i=0;i<43;i++){
    const x=r(8,339),y=r(364,604);
    wash(x,y,r(45,133),r(15,57),pick(['#71adac2b','#45586629','#96a79412']),r(-.43,.05));
  }
  B(0,0,1600,1000,G(0,0,1600,10,[0,'#08101d82'],[.22,'#17102536'],[.41,'#11182714'],[.65,'#170f1d0d'],[.91,'#200f1c57'],[1,'#100e1a97']));
  B(0,0,1600,1000,G(0,0,0,1000,[0,'#100d2094'],[.13,'#1725393e'],[.36,'#17152008'],[.6,'#11122466'],[1,'#090d1bf1']));
  wash(824,269,432,373,'#c3d7af58');
  wash(1051,287,278,336,'#ffcf6f3a');
}
function loweredLeg(side,x,y,yaw){
  group(()=>{
    E(37,218,122,21,'#060a17c9',null,1,.045);
    // Heavy support foot: three articulated toe plates and a wide heel.
    P('M-53 137L51 146L130 171Q170 187 150 217L128 227H-19L-65 216Z',
      Fe(-61,167,134,212),pitch,4);
    P('M-64 201Q-25 210 11 210L138 204L154 211L143 230Q87 238 8 230L-65 224Z',
      G(0,201,0,227,'#452626','#252231','#111521'),pitch,3);
    S('M-56 209L15 217L135 212L149 208M-64 221L7 227L130 226','#9d6450',2.2);
    for(const [x1,y1,w] of [[31,155,57],[68,164,50],[106,175,38]]){
      const shoe=P('M'+x1+' '+y1+'q'+w+' -2 '+(w+11)+' '+(194-y1)+'l-5 12l-'+w+' 2l-15 -19Z',
        G(0,y1,0,209,'#4e4040','#876143','#33242e','#151823'),pitch,2.2);
      rivet(x1+11,y1+12,3);
      L(x1+5,y1+5,x1+w*.39,y1+5,'#c08c57',2.1);
      hatch(shoe,[x1,y1,x1+w,213],32,'#8e9a9346',8,6);
    }
    // Main piston and both guides; the newer sleeve still has tin on it.
    P('M-41 -2H39L42 173L24 187L-35 179Z',Fe(-44,84,38,86),pitch,3.4);
    for(const a of [-39,36]){
      B(a-7,35,15,134,Cu(a-8,43,a+6,44));
      L(a+5,42,a+5,143,'#f1ae63',1.3);
    }
    for(const d of [72,87,104,121,140,159]){
      E(0,d,48,12,Cu(-45,d,42,d),pitch,1.9);
      S('M-23 '+(d+7)+'q29 8 52 -1','#fdb460',1.32);
    }
    const tibia=P('M-56 -10L38 -15L52 28L35 122L18 141L-34 119L-56 41Z',
      G(-58,45,62,54,'#151826','#1f3a3b','#617361','#385a56','#22212a','#452b2e'),pitch,4);
    wear(tibia,[-43,-10,52,115],138);
    S('M-37 44L-15 110L18 131L30 116L41 34M-27 53L-10 99L-1 67L14 111L30 53','#986339',2.2);
    P('M-56 141Q12 169 56 136L54 157Q6 179 -53 162Z',Cu(-59,148,54,154),pitch,2.7);
    joint(-29,164,23,6);
    // Exposed knee joint, frontal shield split to permit flexion.
    E(2,-3,79,71,G(-60,-53,51,53,'#1c1e2a','#66402f','#2b252c','#161926'),pitch,4);
    const shell=P('M-62 -40Q-11 -92 47 -52Q80 -33 67 18L46 53L5 66L-53 35L-68 -11Z',
      G(-58,-39,45,56,'#44605b','#61755f','#1f393d','#182432','#3b3031'),pitch,3);
    hatch(shell,[-69,-56,62,58],146,'#84948a4a',-3,13,1.1);
    S('M-53 -38Q-2 -80 45 -47L61 -23M-51 -25Q-5 -54 33 -39L54 -13L35 31L3 46L-40 17Z',
      '#c38147',3.1);
    S('M-40 -26L-25 10L0 28L31 16L42 -7','#2c2329',2.4);
    for(const a of [-23,-8,7,22]){
      S('M'+a+' -23l-3 23l-4 8','#0f2027',6);
      S('M'+(a+3)+' -25l-3 22','#708076',1.23);
    }
    joint(65,-2,31,6);
    rivet(4,51,4);
    arc(6,-2,69,3.4,4.61,'#a8b699',2.1);
  },x,y,yaw,side,1);
}
function seat(){
  // The archivist has sat down on the landing to fold his service record.
  E(863,564,245,40,'#141221da');
  P('M743 473Q854 453 964 481L986 541Q971 588 910 591L782 584Q741 562 726 524Z',
    G(830,490,816,595,'#343334','#302732','#212331','#13121e'),pitch,4);
  for(let k=0;k<4;k++){
    const y=514+14*k;
    S('M735 '+y+'Q845 '+(y+48)+' 968 '+(y-2),'#141625',15);
    S('M735 '+y+'Q845 '+(y+48)+' 968 '+(y-2),k%2?'#734433':'#5b4737',7.6);
    S('M735 '+(y-4)+'Q845 '+(y+44)+' 968 '+(y-6),'#986246',1.7);
  }
  for(const direction of [-1,1])group(()=>{
    const thigh=P('M55 527Q127 464 190 489L234 526L192 601L156 597L60 576Z',
      G(82,490,117,592,'#233440','#654531','#281f2c','#131721'),pitch,3.8);
    hatch(thigh,[51,501,198,598],163,'#85897636',16,-5);
    for(const x of [98,116,132,150]){
      const y=515-(x-98)*.38;
      S('M'+x+' '+y+'q-14 40 14 71','#161625',13);
      S('M'+x+' '+y+'q-14 40 14 71','#8d5836',6);
    }
    const leg=P('M23 509L107 490L120 542L125 581L98 603L21 590Z',
      G(29,500,110,607,'#654738','#36514c','#1d3338','#131722'),pitch,3.2);
    wear(leg,[28,453,110,606],73);
    S('M34 519L29 582L96 594L116 580L111 541','#976239',2.8);
    for(const [x,y] of [[39,536],[45,581],[96,587]])rivet(x,y,3.86);
  },850,0,0,direction,1);
  loweredLeg(-1,646,554,.083);
  loweredLeg(1,1051,545,-.081);
  // A bolted leather apron protects the recorder wheel between the knees.
  P('M733 508Q828 552 964 504L962 574L918 616L783 611L738 562Z',
    G(731,510,956,588,'#382329','#6c402d','#422431','#311f2b','#1d1b27'),pitch,3.7);
  S('M740 530L747 556L791 602L913 606L952 570L957 519','#af6e40',2);
  for(let j=0;j<9;j++)rivet(758+j*21,555+16*sin(j*PI/8),3.7,true);
  P('M806 539H886L876 581L843 608L817 581Z',Cu(807,566,887,565),pitch,2.4);
  joint(846,572,19,8,Fe);
}

function clerk(){
  // The old workbench machine has been extended twice. The civics office
  // added tall guides below its tool arms and a second pair of shoulder pins.
  P('M680 310Q715 246 776 269L935 269Q999 261 1022 316L1010 402L965 499L938 539H757L709 435Z',
    G(684,309,991,385,'#211d2b','#5b382e','#17242b','#352128','#191822'),pitch,5);
  for(const side of [-1,1])group(()=>{
    P('M94 305L154 282L196 308L189 398L176 445L140 484L117 456Z',
      Fe(129,332,184,343),pitch,3.8);
    for(let i=0;i<5;i++){
      const y=321+i*22, x=184-i*5;
      S('M'+(x-22)+' '+(y-2)+'q-4 14 29 6',pitch,12);
      S('M'+(x-22)+' '+(y-2)+'q-4 14 29 6','#9f5d37',6.9);
      rivet(x-6,y+6,3.35);
    }
    S('M137 280Q191 210 203 323M112 274Q158 202 180 250',pitch,11.3);
    S('M137 280Q191 210 203 323M112 274Q158 202 180 250','#88442d',5.5);
    S('M137 278Q187 210 201 328M111 273Q157 201 179 249','#ebb961',1.73);
  },847,0,0,side,1);
  const panel=P('M697 307L742 277L798 279L885 277L959 268L1010 310L990 401Q965 470 943 504L902 536L793 529L747 495L712 423Z',
    G(708,304,963,408,'#475957','#23383e','#193137','#436157','#1b3135','#17222d','#373034'),pitch,5.1);
  wear(panel,[699,284,1000,497],230);
  hatch(panel,[698,291,996,465],453,'#a8b99a35',12,-35,1.4);
  S('M709 319L749 291L801 298L862 318L951 277L997 313L979 394Q963 463 929 496L908 514L778 496L746 451L728 396Z',
    '#a56a42',3.3);
  S('M712 326L750 303L778 306Q832 360 906 312L955 291L982 317M759 479L795 519L869 516L933 498',
    '#0f1f29',5.7);
  S('M710 318L752 291L772 295M952 277L998 313L991 347M975 405L954 452','#f8c46b',1.85);
  for(const [x,y] of [[733,323],[747,310],[793,314],[945,303],[971,314],[976,348],[963,387],[955,408],[731,363],[739,386],[745,415]])rivet(x,y,4.2,true);
  // Matching inset vents point inward; the centre case remains shut.
  for(const side of [-1,1])group(()=>{
    for(let i=0;i<4;i++){
      const y=355+i*18,x=134-i*3;
      P('M'+(x-36)+' '+y+'l21 -16h9l-3 9l-26 20Z','#0d1924',pitch,1.2);
      S('M'+(x-35)+' '+(y+14)+'l27 -19l3 -9','#8d8056',1.64);
    }
    P('M124 321Q133 295 149 291L160 342L157 364Q139 338 124 321Z',Cu(127,318,160,313),pitch,2.4);
    S('M137 319L143 310L154 346','#ffcd88',1.7);
    P('M67 461L101 434L111 448L82 493Z','#49262a',pitch,2);
  },849,0,0,side,1);
  // His guild badge is a tiny suspended escapement. Its silhouette repeats
  // the great pendulum at the far end of the hall.
  E(839,386,94,83,Fe(760,318,921,431),pitch,4);
  E(838,385,87,76,Cu(762,350,908,407),red,2.7);
  E(837,384,76,66,'#192831',red,2.4);
  E(836,383,66,56,G(785,338,881,430,'#453333','#1d343b','#16222f','#423736'),'#b57c42',2.4);
  for(let i=0;i<18;i++)rivet(838+82*cos(period*i/18),385+71*sin(period*i/18),3);
  P('M839 332L855 376L843 394L834 392L825 378Z',Au(824,331,848,335),pitch,2.1);
  round(839,398,28,Au(815,384,861,413),pitch,2.6);
  round(839,398,20,R(849,384,35,'#9b955d','#33645e','#151d28'),pitch,2.5);
  S('M829 397Q832 385 845 386L853 392','#eace84',1.8);
  S('M779 384Q792 368 797 384Q803 394 813 375L807 358L817 352L821 367M857 350L870 361L864 380Q861 398 880 382Q885 372 893 383',
    '#a56636',2.7);
  S('M779 386Q793 373 799 392L817 401M868 400L891 387','#e6b964',1.6);
  // Lower drawer seam deliberately gives away no cylinder.
  P('M780 461H913L922 502L906 527H790L773 506Z',Cu(779,466,919,491),pitch,2.5);
  channel(791,475,113,35,'#332732',pitch);
  E(842,501,23,9,null,'#c89558',4.2);
  // Ribbed neck, an iron yoke with brass washers.
  P('M783 207L900 209L911 282L890 317L823 336L756 310L767 274Z',Fe(755,290,901,308),pitch,3.7);
  for(let i=0;i<4;i++){
    const y=246+i*17;
    S('M765 '+y+'Q828 '+(y+70)+' 911 '+(y-6),pitch,20);
    S('M765 '+y+'Q828 '+(y+70)+' 911 '+(y-6),'#875035',12.3);
    S('M766 '+(y-4)+'Q829 '+(y+66)+' 911 '+(y-10),'#ffc574',2.15);
  }
  S('M748 276Q775 347 846 338Q922 328 936 265',pitch,17);
  S('M748 276Q775 347 846 338Q922 328 936 265','#62736a',8.2);
  S('M748 277Q775 345 846 336Q922 328 936 264','#d39152',3.1);
}
function face(){
  // He glances down over his reading lenses. Neither an angry brow nor a
  // red alarm light: his concern is the form, and the papers in his hands.
  group(()=>{
    // Adjustable ear trumpets and the stamp spring keyed into the backplate.
    for(const dir of [-1,1])group(()=>{
      E(79,24,24,43,Cu(65,13,101,12),pitch,4);
      E(92,26,17,36,Fe(80,22,108,28),pitch,3.7);
      E(99,28,11,26,Cu(83,18,112,23),red,2.3);
      E(102,29,6,16,'#192731',pitch,1.8);
      for(const y of [15,30,44])L(95,y,106,y,'#b57644',2.45);
      S('M71 54Q89 61 85 77Q81 95 59 97',pitch,8.5);
      S('M71 54Q89 61 85 77Q81 95 59 97','#7e4937',5.3);
      S('M73 53Q94 66 77 88','#e6a14e',1.7);
    },0,0,0,dir,1);
    // Stacked folio mechanism in the domed crown.
    const helmet=P('M-87 14Q-93 -32 -66 -56Q-38 -87 5 -86Q53 -82 75 -49Q97 -10 78 47L60 79L29 98L-28 97L-71 69Z',
      G(-88,-53,73,4,'#405952','#273c42','#5a6250','#375450','#252e36','#1c252e','#5b4735'),pitch,4.1);
    hatch(helmet,[-88,-79,83,91],251,'#bed2a732',-18,24,1.35);
    wear(helmet,[-73,-68,74,57],87);
    S('M-87 -4Q-88 -42 -53 -66Q-29 -84 8 -82','#a8be9f',2.5);
    S('M-60 -58Q-25 -78 19 -69L44 -59M-32 -66L-39 -33M-21 -69L-28 -37M47 -58L54 -23',
      '#142330',3.4);
    P('M-23 -81H17L25 -28L8 -21L-15 -28Z',Cu(-24,-64,21,-54),pitch,2);
    S('M-18 -78L-11 -33L6 -28M13 -76L16 -47','#ffc573',1.8);
    rivet(1,-58,5.35,true);
    // Ventilated finial with a small wind ring, not an officer's crest.
    E(0,-83,28,9,Cu(-28,-89,28,-79),pitch,2.4);
    channel(-15,-96,32,14,Fe(-18,-87,20,-90),pitch);
    E(0,-98,21,6,Au(-22,-104,17,-94),pitch,2.4);
    P('M-15 -101Q-8 -111 1 -109Q14 -109 16 -101Z','#886946',pitch,2.5);
    // A broad softly worn visor. Its tilt follows the neck, not the page.
    const brow=P('M-93 -18Q-63 -44 -8 -44Q48 -43 78 -22L82 -6L51 -3Q9 -12 -26 0L-85 15Q-99 11 -93 -18Z',
      G(-91,-19,94,-3,'#334842','#798975','#2a4949','#223639','#523d35','#111c26'),pitch,3.5);
    wear(brow,[-91,-39,77,2],44);
    S('M-92 -16Q-48 -57 36 -37M-87 -4Q-63 -23 -25 -28L38 -29L75 -16','#c99457',2.6);
    S('M-85 11Q-16 -23 76 -9','#eeaa57',2.7);
    for(const x of [-70,-50,-29,14,38,61])rivet(x,-31+Math.abs(x)*.23,3.15);
    P('M-79 13L-70 66L-29 94L23 92L51 75L68 16L26 -4L-30 0Z',
      G(-68,10,53,71,'#65432e','#b46d3b','#58302c','#382736','#6b4530','#bf7743'),pitch,2.5);
    P('M-69 41L-43 43L-32 84L-65 59Z',Cu(-57,33,-40,72),pitch,1.8);
    P('M30 46L63 27L55 61L34 83L23 80Z',Cu(30,48,55,72),pitch,2);
    rivet(-60,52,4.3,true);rivet(47,54,4.3,true);
    // A small sound-box with copper reeds; four slots and the jaw mounts.
    P('M-44 56Q-11 38 29 52L35 75L12 94L-22 95L-45 75Z',
      G(-44,52,31,86,'#e1ac59','#70412e','#292130','#573532','#bf7042'),pitch,2.8);
    P('M-34 60Q-10 48 22 58L24 74L9 84H-22L-35 74Z','#1d1b25',pitch,2.1);
    for(let i=0;i<8;i++){
      const x=-29+7*i;
      S('M'+x+' '+(62-Math.sin(i*.47)*4)+'l2 15','#9e6543',3.2);
      L(x,65,x+1,70,'#e6a05a',.89);
    }
    S('M-35 89L-24 96L11 96L27 85','#efab53',2.35);
    L(-52,21,18,12,pitch,8);L(-50,20,20,12,'#dc9c53',4);
    // Lenses are different: one for distance, one for reviewing a seal.
    for(const [x,y,d,angle] of [[-48,23,29,.28],[23,18,35,.06]]){
      group(()=>{
        E(1,4,d+3,d+4,'#1b2029',pitch,3.1);
        round(0,0,d+1,Au(-d+5,-d,d-3,d),pitch,3.25);
        round(0,0,d-4,null,'#422328',1.57);
        round(0,0,d-8,R(10,-10,d+12,'#abc3ab','#4c7e77','#1d4345','#121c2c'),pitch,2.4);
        round(-2,6,d*.354,R(-4,1,d*.56,'#24363b','#071322','#0e202d'),'#a8ae7b',1);
        for(let i=0;i<7;i++){
          const a=period*i/7;
          L(-2+d*.36*cos(a),6+d*.36*sin(a),d*.58*cos(a+.19),d*.58*sin(a+.19),'#b2c4ac67',1);
        }
        E(6,-6,d*.15,d*.075,'#fbebbb',null,1,-.56);
        round(-5,5,1.8,'#a7d2ca');
        arc(0,0,d-11,4.28,5.77,'#f3d099',2.7);
        arc(0,0,d-4,2.93,4.29,'#ffe8ae',1.57);
        arc(0,0,d-13,.87,1.91,'#b08c54',1.45);
      },x,y,angle,.94,1);
    }
    P('M-23 27L-13 12L-7 12L-2 23L-6 44L-15 49L-24 45Z',Au(-25,30,0,30),pitch,1.9);
    rivet(-13,24,3.2,true);
    // One folding loupe swung open above his left eye.
    S('M48 -4L65 -37L80 -44M60 4L82 -28',pitch,5.5);
    S('M48 -4L65 -37L80 -44M60 4L82 -28','#cc8a46',2.9);
    E(67,-42,27,13,'#6c99945e','#211723',5.3,-.54);
    E(67,-42,27,13,null,'#d59d60',2.5,-.54);
    S('M54 -39L71 -51L82 -53','#fce0a7',1.9);
    joint(55,0,7,0);
    S('M73 -51L80 -35M80 -5L83 9M65 43L54 69L32 88','#f2bf75',1.78);
  },840,211,-.108,1.04,1.02);
}

function limb(x1,y1,x2,y2,d,front=false){
  // A forked sleeve with an exposed slide and a copper ferrule at each end.
  // Local y follows the segment, so the two differently sized sets of arms
  // have mechanically plausible joints when folded.
  const length=hypot(x2-x1,y2-y1);
  group(()=>{
    const z=length, springEnd=z*.75;
    for(const dir of [-1,1]){
      const x=d*dir*.68;
      B(x-6,9,12,z-19,Fe(x-6,0,x+6,0));
      L(x+dir*6,7,x+dir*6,z-20,pitch,2);
      L(x-dir*5,12,x-dir*5,z-17,'#898773',1.8);
    }
    const slide=brush([[-d*.58,6],[d*.63,2],[d*.37,z-9],[-d*.42,z-13]],Fe(-d*.7,15,d*.6,14),pitch,2.2);
    hatch(slide,[-d*.6,0,d*.6,z-18],54,'#bcc8a63e',-.4,18,1.3);
    const casing=brush([[-d,16],[d,16],[d*.94,z*.43],[d*.78,springEnd],[d*.52,springEnd+6],[-d*.53,springEnd+6],[-d*.79,springEnd],[-d*.99,z*.43]],
      Cu(-d,z*.3,d,z*.26),pitch,3.8);
    wear(casing,[-d,16,d,springEnd],45);
    hatch(casing,[-d,18,d,springEnd],81,'#5b332f50',-7,14,1.1);
    if(front){
      const cover=brush([[-d*.74,19],[d*.82,19],[d*.6,z*.57],[0,z*.67],[-d*.64,z*.54]],
        G(-d*.75,14,d*.77,21,'#763226','#cd663b','#ef9250','#7e3426','#37232e'),red,2.1);
      S('M'+(-d*.59)+' 37L'+(-d*.4)+' '+(z*.49)+'L0 '+(z*.59)+'L'+(d*.5)+' '+(z*.53),'#f8b96d',1.8);
      for(const x of [-d*.37,d*.37])rivet(x,z*.33,3.3,true);
      wear(cover,[-d*.68,23,d*.7,z*.54],60);
    }else{
      const cover=brush([[-d*.53,z*.26],[d*.55,z*.25],[d*.47,z*.61],[d*.02,z*.64],[-d*.51,z*.57]],
        Fe(-d*.55,0,d*.41,0),pitch,2.4);
      wear(cover,[-d*.5,z*.24,d*.4,z*.68],30);
      for(let j=0;j<4;j++)L(-d*.3,z*(.34+j*.062),d*.29,z*(.34+j*.062),pitch,3.8);
    }
    for(const [y,s] of [[22,1],[32,.99],[springEnd-4,.86],[springEnd+8,.71],[z-16,.65]]){
      const x=d*s;
      E(0,y,x+2,5.6,Au(-x,y,x,y),ink,1.85);
      L(-x*.68,y-2.6,-x*.1,y-2.8,'#ffe7a4',1.12);
    }
    for(const v of [-1,1]){
      const a=v*d*.94,b=v*d*.77;
      L(a,37,b,springEnd-8,v<0?'#ffd67d':'#4c2729',1.4);
      rivet(a*.92,45,2.38);
    }
  },x1,y1,atan2(y2-y1,x2-x1)-PI/2);
}
function shoulders(){
  // Upper: the wider pair lift and guide. Lower: the close pair crease.
  for(const [x,y,a,b,u,v,side] of [[688,294,482,359,512,264,-1],[1015,302,1190,372,1165,222,1]]){
    S('M'+x+' '+(y+24)+'Q'+(x+side*78)+' '+(y+81)+' '+a+' '+(b+10),pitch,10);
    S('M'+x+' '+(y+24)+'Q'+(x+side*78)+' '+(y+81)+' '+a+' '+(b+10),'#a86537',4.6);
    S('M'+(x+side*9)+' '+(y-28)+'Q'+(a+side*91)+' '+(b-89)+' '+(a+side*13)+' '+(b-14),pitch,7.3);
    S('M'+(x+side*9)+' '+(y-28)+'Q'+(a+side*91)+' '+(b-89)+' '+(a+side*13)+' '+(b-14),'#7a4b34',3.3);
    limb(x,y,a,b,28);
    limb(a,b,u,v,27,true);
    joint(a,b,37,8);
    joint(u,v,23,5,Fe);
    const cap=P('M'+(x-60)+' '+(y+15)+'q1 -65 55 -71q57 -4 68 64l-12 33l-19 -37l-34 -11l-38 13l-12 14Z',
      G(x-56,y-28,x+39,y+28,'#4c282e','#cd6740','#ffb45c','#723225','#2a1c26'),pitch,3.4);
    wear(cap,[x-61,y-46,x+63,y+28],106);
    joint(x,y,45,9);
    arc(x,y,48,3.48,5.81,'#ffc177',2.4);
    arc(x,y,50,.34,1.9,'#171520',3.2);
    S('M'+(x-43)+' '+(y-22)+'q42 -56 87 -3','#edaa58',1.6);
  }
  for(const [x,y,a,b,u,v,side] of [[695,389,537,470,709,477,-1],[1005,398,1176,486,980,479,1]]){
    limb(x,y,a,b,26);
    S('M'+x+' '+y+'Q'+(x+side*52)+' '+(y+90)+' '+a+' '+b,pitch,7.45);
    S('M'+x+' '+y+'Q'+(x+side*52)+' '+(y+90)+' '+a+' '+b,'#c36e43',3.2);
    joint(x,y,31,7);
    limb(a,b,u,v,30,true);
    joint(a,b,36,7);
    joint(u,v,25,6);
    for(const n of [0,1,2]){
      const q=(n+2)*.155;
      rivet(a+(u-a)*q,b+(v-b)*q+4,2.61,true);
    }
  }
}
function palm(x,y,yaw,side){
  // Four visible articulated knuckles and a hinge pin below each wrist.
  group(()=>{
    P('M-28 2L-15 -19L14 -25L24 -12L46 -12L58 -2L49 22L38 34L14 33L-4 26L-13 30L-25 16Z',
      G(-21,-18,38,27,'#642f2b','#df733d','#8a442e','#43232c','#e9974b'),pitch,2.9);
    P('M-17 2L3 -15L19 -15L35 11L17 23L-6 15Z',
      Cu(-15,-4,30,3),red,1.72);
    S('M-11 0L1 -10L19 -9M-6 13L16 19L28 12','#f7a55c',1.4);
    rivet(4,4,5,true);
    for(const x of [18,31,44])rivet(x,27,3.8,true);
  },x,y,yaw,side,1);
}
function fingers(points,w) {
  // A curved set of segmented phalanges. Never draw the fingers as a rake.
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    const d=hypot(u-x,v-y);
    group(()=>{
      P('M'+(-w*.8)+' 0L'+(-w)+' '+(-d*.6)+'L'+(-w*.69)+' '+(-d)+'L'+(w*.83)+' '+(-d)+'L'+w+' '+(-d*.47)+'L'+(w*.76)+' 0Z',
        Cu(-w,1,w,-2),pitch,1.9);
      L(-w*.75,-d*.13,-w*.77,-d*.78,'#ffd77d',1.3);
    },x,y,atan2(v-y,u-x)+PI/2);
    round(x,y,w*.85,G(x-w,y-w,x+w,y+w,'#ffd379','#cf7140','#65322a'),red,1.13);
    if(i===1)rivet(x,y,w*.38,true);
    else L(x-w*.41,y+w*.46,x+w*.35,y+w*.45,'#56262e',1.22);
    if(i===points.length-1){
      E(u,v,w*.71,w*.9,Cu(u-w,v,u+w,v),pitch,1.35,atan2(v-y,u-x)+PI/2);
      L(u-2,v-3,u+1,v-1,'#edc170',.95);
    }
  }
}
function holdBack(){
  palm(535,240,-.49,1);
  palm(1140,206,.31,-1);
  palm(732,467,-.09,1);
  palm(960,461,.05,-1);
  group(()=>{
  fingers([[534,193],[525,172],[533,151],[551,145],[560,159]],9.3);
  fingers([[549,186],[544,164],[551,148],[566,147],[571,164]],8.6);
  fingers([[558,182],[561,161],[570,149],[583,154],[584,166]],7.4);
  },8,39);
  fingers([[1141,187],[1145,169],[1129,153],[1110,158],[1101,170]],9.2);
  fingers([[1122,185],[1129,175],[1114,161],[1098,166],[1090,182]],8.1);
  fingers([[1111,183],[1104,175],[1091,173],[1082,178],[1081,196]],7.1);
  fingers([[753,460],[762,438],[786,429],[801,437]],9.3);
  fingers([[946,455],[932,431],[911,437],[904,449]],10.4);
}
function holdFront(){
  // Pinch the raised ends between the first and fourth fingers.
  group(()=>{
  fingers([[515,200],[523,178],[542,176],[551,186]],9.5);
  fingers([[537,211],[556,216],[566,203],[563,188]],9.45);
  fingers([[548,214],[567,215],[577,208],[575,196]],7.35);
  },8,39);
  fingers([[1140,202],[1128,180],[1112,179],[1100,188]],10);
  fingers([[1120,221],[1105,212],[1095,199],[1099,190]],8.8);
  fingers([[1113,226],[1097,220],[1086,202]],7.45);
  // One thumb flattens the fold, another traps its very last corner.
  fingers([[756,469],[762,447],[782,441],[802,445],[812,456]],9.45);
  fingers([[740,477],[761,484],[784,473],[789,464]],8.9);
  fingers([[949,458],[928,449],[914,449],[904,455]],10);
  fingers([[956,482],[939,472],[932,455],[915,457]],9.7);
  fingers([[942,487],[926,480],[918,469],[905,470]],8.3);
  fingers([[932,493],[917,489],[911,481],[902,482]],7.4);
  // Clipped brass nails, dark seams and tiny reflected edge light.
  S('M759 438L770 434L787 433M787 467L794 462M920 439L936 446M926 485L934 490M1104 181L1114 175',
    '#fff095',1.38);
}

function strip(near,far,fill,n=16,muted=false){
  /* Each pair of edges is a hand-placed cubic. Perforations follow the
     turn of the strip, spaced more closely where the sheet foreshortens. */
  const at=(p,t)=>[0,1].map(j=>
    (1-t)**3*p[j]+3*(1-t)**2*t*p[j+2]+3*(1-t)*t*t*p[j+4]+t**3*p[j+6]);
  const path='M'+near.slice(0,2).join(' ')+'C'+near.slice(2).join(' ')+'L'+far.slice(6).join(' ')+
    'C'+[far[4],far[5],far[2],far[3],far[0],far[1]].join(' ')+'Z';
  P(path,fill,'#3b2425',1.8);
  S('M'+near.slice(0,2).join(' ')+'C'+near.slice(2).join(' '),muted?'#c79358':'#fff3c7',1.15);
  clip(path,()=>{
    for(let i=0;i<n;i++){
      const t=(i+.47)/n, [a,b]=at(near,t),[x,y]=at(far,t);
      const angle=atan2(y-b,x-a), breadth=hypot(a-x,b-y);
      const col=muted?'#51302c99':'#4b302ada';
      if(breadth<7)continue;
      for(const pos of [.13,.88])E(a+(x-a)*pos,b+(y-b)*pos,1.3,1.52,col,null,0,angle);
      if(i%8===0)L(a,b,x,y,muted?'#6737256d':'#95644455',.78);
      for(const pos of [.3,.46,.59,.74]){
        if(r()>.55)E(a+(x-a)*pos,b+(y-b)*pos,r(1,2.1),1.44,col,null,0,angle);
      }
    }
  });
}
function foldedTape(){
  // The left end is fed from a shallow input tray at the top step.
  // A turn returns the record inside the upper elbow to the lower hands.
  P('M391 508L486 503L535 532L517 558H394L381 549Z',
    G(382,511,534,541,'#42242b','#816245','#1c2731'),ink,2.8);
  for(let i=0;i<5;i++){
    const y=542-i*8;
    const dx=i%2?7:0;
    P('M'+(391+dx)+' '+y+'l23 -17l60 -7l39 13l-28 15Z',
      G(399,y,491,y-3,'#b17442','#eed497','#865638'),red,1.7);
    S('M'+(391+dx)+' '+y+'l98 4l21 -15','#ffdd93',1.7);
  }
  strip([421,496,365,466,394,416,436,365],[457,499,398,448,426,424,461,387],
    G(400,496,447,373,'#e1aa61','#865135','#d69e58','#805332'),24,true);
  strip([436,365,473,311,402,242,499,204],[461,387,514,293,447,260,511,231],
    G(460,367,470,174,'#7c4830','#d3a05a','#edd695','#bf773d','#fada88'),32,true);
  strip([499,204,522,196,547,216,562,210],[511,231,533,227,540,242,565,240],
    G(502,217,565,233,'#cf8744','#fce098','#b66b40'),11);
  strip([562,210,612,191,651,215,614,261],[565,240,593,226,617,218,600,250],
    G(573,211,630,258,'#f8cb6d','#fff3ae','#edb966','#ab623b'),14);
  strip([614,261,608,276,597,291,616,308],[600,250,577,271,572,299,592,329],
    G(576,277,606,280,'#feb960','#a86c3b','#7c492f'),16,true);
  strip([616,308,656,346,703,339,718,388],[592,329,639,371,663,354,687,408],
    G(609,314,706,391,'#edb265','#fff2ab','#f5c46e','#ba7643'),18);
  strip([718,388,731,405,723,435,775,442],[687,408,702,447,725,463,772,482],
    G(711,395,742,478,'#9b5b3b','#ddb164','#fff0ad','#b57940'),17);
  // A loose loop lifted clear of the right-hand piston.
  strip([948,448,959,390,1052,396,1075,362],[955,475,989,415,1071,421,1105,377],
    G(959,464,1097,383,'#eba949','#ffe5a0','#fff2af','#b9733e'),22);
  strip([1075,362,1133,292,999,290,1046,215],[1105,377,1158,304,1029,262,1079,226],
    G(1033,223,1074,364,'#b97038','#efbd70','#d58342','#ffc55e','#f6d884'),28);
  strip([1046,215,1054,178,1104,175,1128,180],[1079,226,1086,202,1103,203,1123,210],
    G(1048,208,1129,211,'#7f482d','#e29a48','#ffefab'),13);
  P('M1128 180L1157 170L1166 198L1123 210Z',G(1131,193,1165,185,'#a85b32','#ffe391'),red,1.7);
  for(let i=0;i<4;i++)round(1145+i*4,193-2*i,1.2,'#67412e');
  // Accordion folds stack below the thumb. Keep the seal exposed: the name
  // on the instruction is learned in the text, not typeset on this plate.
  E(856,509,91,16,'#110e18aa');
  wash(866,473,254,123,'#ffb33462',-.09);
  wash(875,465,170,75,'#ffd56d61',-.08);
  for(let i=0;i<6;i++) {
    const y=495-i*7,dx=i%2?8:0;
    P('M'+(784+dx)+' '+y+'l35 -17l113 8l-24 19l-84 5Z',
      G(783,y,935,y,'#90603a','#ffde90','#cd8141','#885030','#e1b466'),red,1.8);
    S('M'+(785+dx)+' '+y+'l41 14l80 -6l25 -19','#fee19f',1.5);
    for(let j=0;j<12;j++)E(824+j*6.7,y+11-j*.47,1.23,.99,'#633225');
  }
  strip([773,438,811,442,822,428,846,435],[773,484,802,483,818,477,843,478],
    G(788,447,842,467,'#e6a059','#fff6bd','#eeaf58','#995531'),11);
  P('M838 435L911 442L929 467L911 495L849 504L826 491Z',
    G(842,443,907,502,'#bd722f','#fff6bd','#fff5c8','#f8c56d'),red,1.94);
  S('M835 444L831 488L848 499L912 491','#fff8c6',1.3);
  for(let i=0;i<11;i++)E(840+i*5.7,446+.17*i,1.15,1.31,'#64372b');
  // Blind stamp impressed in the paper. Dark on the upper lip; warm on
  // the lower. The same offset is used by the magnifier in the inspection.
  group(()=>{
    E(0,0,20,19,'#d7984f','#4f282a',3.3);
    E(.3,.8,17.5,17,'#ffe29a','#fff6bd',1.74);
    E(0,0,13,12.7,'#efca84','#783723',1.94);
    for(let j=0;j<14;j++){
      const a=period*j/14;
      L(15*cos(a),15*sin(a),17*cos(a),17*sin(a),'#a7623c',1.36);
    }
    S('M-7 5L-6 -4L-2 0L1 -8L4 0L8 -4L7 4L-7 5M-5 8L6 7','#642a23',2.3);
    S('M-6 6L6 5M-1 -5L-3 0','#fff6d2',1.44);
  },880,470,-.13,1.04,.98);
  // One corner of the original touches the folds under the lower right hand.
  P('M902 488L917 460L946 453L958 472L944 492Z',G(911,483,951,468,'#eb9841','#ffde89','#ab6a34'),red,1.8);
  S('M902 488L912 471M924 488L943 490','#fff2ac',1.6);
}

function inspector(){
  // Inspector Sterling, seen from behind. Only his near cheek and ear are
  // visible here: the clockmaker's monocle is over the far (left) eye.
  wash(304,622,316,347,'#0a1422c0');
  P('M16 1023L26 723Q41 646 123 616L181 586L232 524L316 521Q381 555 417 615Q517 670 530 746L508 1038Z',
    G(39,766,475,683,'#10151f','#2b3240','#171c29','#202635','#111724','#273039'),pitch,5.6);
  // Distant face, three-quarters away towards the clerk.
  P('M223 479L234 526L240 558L313 614L353 578L369 580Q389 569 389 550L384 537L393 528L389 509Q407 506 405 499L386 473L367 429L289 424Z',
    G(277,535,388,512,'#351f2a','#543433','#8b4935','#ca7441','#f8c56d'),pitch,3.8);
  P('M356 463Q383 496 364 514L330 549L279 541L260 493L275 445Z','#412735');
  P('M190 450Q185 496 206 506L194 524L217 522L216 548L253 539L272 549L304 522L320 514L326 490L339 479L336 515L348 508L366 471L365 443L284 394Z',
    G(211,433,331,525,'#282534','#171722','#34323a','#151823','#281f2a'),pitch,4);
  S('M224 508Q230 500 225 483L266 513L270 492M285 522Q290 515 295 495L302 500L312 475',
    '#5e5045',2.4);
  P('M345 501Q328 481 322 502Q316 517 334 530L349 521Z',
    G(327,495,347,524,'#a56143','#522d2d'),pitch,2.1);
  S('M337 505Q327 494 326 508L335 518L337 512M374 524L387 517M385 540L376 540',
    '#331e28',2.25);
  S('M385 477L401 498L389 505M389 519L385 529L381 532M387 550L376 573L368 575M344 503Q340 493 332 495',
    '#f6bc6c',2.15);
  for(let i=0;i<27;i++){
    const x=r(345,379),y=r(532,571);
    L(x,y,x-1,y+3.45,'#4e30316e',1.8);
  }
  P('M362 481Q373 486 384 478L379 488Q369 489 362 481Z','#f3d288',pitch,1.4);
  E(379,483,3.8,4.35,'#171c24');
  round(380.2,481.3,1.1,'#ffe9a1');
  S('M357 478L369 475L386 471M369 491L377 492M382 497L384 505','#783936',2.1);
  // Dented felt hat with a mended band and a narrow brass keeper.
  const hat=P('M122 469Q131 453 176 443L193 369Q222 340 251 349L296 362L332 340Q360 344 373 374L384 414L439 435Q463 428 477 420Q492 438 467 454Q424 479 360 469Q259 502 146 492L118 481Z',
    G(146,353,406,471,'#343746','#36444b','#1f2431','#181724','#372835','#59402f'),pitch,4.7);
  hatch(hat,[118,351,489,488],225,'#c7ab7825',11,17,1.26);
  P('M176 447L182 419Q238 438 378 397L388 427Q305 468 174 469Z',
    G(193,427,380,433,'#382227','#5d342d','#241c2a','#76412e'),pitch,3.1);
  P('M126 467L175 445Q174 464 256 448Q351 435 392 415Q433 440 461 432L476 423Q483 448 454 456Q368 466 353 458Q263 497 129 483Z',
    G(140,442,451,438,'#181f2c','#35404b','#171c29','#302531','#594233'),pitch,2.7);
  S('M186 410L197 371Q213 349 235 355L289 369Q316 356 332 344L350 351M376 397L348 409M475 425Q451 450 414 430L390 416',
    '#bb8351',2.1);
  S('M157 448L178 441L190 376Q226 334 261 358M128 474Q176 484 245 477',
    '#96ada1',2.32);
  S('M220 359Q278 390 315 368L333 350M229 363Q261 383 241 415M349 359L358 383L347 395',
    '#131523',3.3);
  P('M334 405L359 397L365 423L335 430Z',Au(336,410,364,420),pitch,1.65);
  P('M340 409L355 404L358 417L342 422Z','#231922',pitch,1.1);
  L(331,416,350,411,cream,2.4);
  for(let j=0;j<12;j++)L(269+j*4,426-j*.75,269+j*4+1,430-j*.75,'#cd9059',1.17);
  for(const [x,y] of [[342,454],[391,459],[455,455],[185,487]])E(x,y,1.4,3.2,'#ced4ac');
  // Rising collar and rain-dark wool catch the rim from the stair.
  const back=P('M133 594L128 534L185 498Q281 509 320 545L398 581L438 542L440 606L428 626Q475 692 467 758L405 1035H37L30 701Q46 628 133 594Z',
    G(58,603,421,595,'#273340','#101622','#222938','#151824','#2e353f','#101421'),pitch,4.5);
  hatch(back,[52,534,441,966],526,'#879a9429',13,22,1.49);
  P('M133 539L186 509L271 527L317 556L400 591L387 642L317 599L163 575L141 608Z',
    G(142,517,391,614,'#1d202d','#2d3542','#202432','#3b3637','#151523'),pitch,3.1);
  S('M417 578L435 547L437 597L426 622L443 650M203 511L270 528L335 560L403 588','#d08744',2.8);
  S('M46 682Q76 623 148 602L133 542L186 507L242 518','#9dada1',2.2);
  S('M66 694L140 626L193 612L223 591M293 610L361 642L391 686L416 714L378 801M169 604Q268 608 325 658',
    '#0e1420',5.5);
  P('M66 690L179 630L208 655L138 669L87 704Z',
    G(85,668,200,645,'#34414a','#161c29','#3c4248'),pitch,2.6);
  rivet(180,646,6,true);
  // No tube in his hand. The inherited leather drawing case stays strapped
  // across his back until he chooses whether to surrender it.
  P('M79 1019L311 646Q334 618 382 618L381 649L350 667L171 1019Z',
    G(302,685,346,703,'#201a26','#50332d','#30202b','#151623'),pitch,3);
  S('M138 949L318 672Q334 640 373 638','#805439',2.6);
  P('M277 688L309 701L293 744L256 723Z',Cu(259,709,312,715),pitch,3.5);
  P('M279 699L298 705L289 731L269 721Z','#39262b',pitch,2);
  L(294,727,284,711,'#c89255',3.1);
  group(()=>{
    P('M-28 0L-28 423L27 426L28 0Z',
      G(-28,0,29,0,'#1a1725','#62422e','#7c4231','#281e2a','#131723'),pitch,4);
    for(const y of [8,21,114,127,245,258]){
      channel(-31,y,63,12,Au(-31,y,30,y),pitch);
      rivet(4,y+6,3.7);
    }
    E(0,0,30,11,Au(-28,-7,31,9),pitch,3);
    E(0,-2,23,7,'#45252b',ink,2);
    S('M-25 34L-24 110M-25 149L-25 229','#af6640',2.4);
  },195,636,.476,1.12);
  P('M104 726Q155 732 171 783L158 804Q145 762 89 754Z',
    G(103,727,145,780,'#60412e','#301c29','#5e3a32'),pitch,3.4);
  S('M103 732Q149 747 164 780M93 750Q144 759 157 798','#b77944',2.25);
  rivet(142,758,4.2,true);
  P('M30 886Q85 886 108 926L98 954Q75 922 16 914Z','#35212b',pitch,3.5);
  S('M29 892Q76 894 99 928M23 911Q74 914 93 940','#a56534',2.3);
  // Open notebook; short ruled lines, deliberately no reproduced order.
  P('M373 732L462 634L539 633L493 750L444 758Z','#382831',pitch,3);
  P('M376 724L462 625Q501 627 519 643L444 739Z',
    G(460,629,453,739,'#ebc98e','#c5a170','#624c3d'),pitch,2.5);
  P('M444 739L518 643L568 652L499 754Z',
    G(533,647,455,738,'#fff1c1','#d2a463','#956742'),pitch,2.8);
  S('M382 722L442 741L497 753L561 659M451 737L519 643','#fff2c7',1.48);
  for(let i=0;i<7;i++){
    const x=474-i*9,y=647+i*11;
    L(x,y,x+29,y+7,'#8e7757',1.2);
    L(x+45,y+11,x+73,y+18,'#8a6e4c',1.14);
  }
  P('M470 777L516 726Q528 719 535 702L548 678L563 668L573 675L561 717Q562 766 515 808Z',
    G(560,665,527,777,'#d59b5b','#9c5634','#4d2e31','#231e2a'),pitch,3.5);
  S('M520 738Q539 726 547 705L558 681M542 742L559 734M565 680L557 711','#482632',2.3);
  L(505,704,611,634,'#1a1722',5.6);
  L(559,666,603,637,'#c68b40',2);
  P('M507 701L492 715L510 706Z','#f1c276',ink,1.24);
  P('M323 1010L357 782L457 717L550 802L464 947L456 1019Z',
    G(362,838,515,939,'#161426','#263242','#101220','#2b2b35'),pitch,4);
  S('M466 724L469 743L539 802M434 767L466 748L523 812M380 828L443 825L421 864',
    '#95633f',2.3);
  for(const [x,y] of [[500,808],[490,827],[478,846]])rivet(x,y,6);
}


function mechanic(){
  // Vivienne only has eyes for her master's old assistant. The goggles
  // are pushed up and the sleeve is torn but the second tube is NOT shown.
  wash(1372,722,318,224,'#090e1ddc');
  const coat=P('M1098 1020L1114 868Q1098 790 1142 712Q1156 644 1255 608L1326 570L1456 559Q1539 622 1596 709L1637 1026Z',
    G(1093,832,1552,916,'#1e2130','#423439','#47272a','#311e2b','#111825'),pitch,5.4);
  hatch(coat,[1105,581,1580,997],648,'#ad905937',-12,31,1.51);
  group(()=>{
  c.translate(1350,558);c.rotate(.124);c.translate(-1350,-558);
  P('M1239 484Q1219 528 1272 551L1348 606L1436 556L1467 498Q1470 422 1377 402Z',
    G(1213,483,1431,548,'#e9a458','#783928','#351e2c','#692b2b'),pitch,3.8);
  P('M1278 457Q1258 479 1252 509L1232 526L1241 540L1236 556L1245 561L1246 578L1255 590L1296 600L1312 635L1386 604L1396 519L1339 435Z',
    G(1240,537,1373,565,'#ffd181','#cf8052','#9d513b','#703031','#301d2b'),pitch,3.3);
  P('M1342 486L1364 535L1349 585L1314 611L1306 577L1279 560L1282 532L1297 504Z',
    '#682f2d');
  P('M1261 495L1287 492L1272 499L1258 505Z','#351e25',red,1.37);
  P('M1256 511L1267 508L1282 509Q1265 523 1256 511Z','#f3d9a1','#532533',2.1);
  E(1262,512,3.87,4,'#1b2430');round(1261,510,1.17,cream);
  S('M1279 506L1286 502M1276 516L1283 515M1250 504L1248 511L1235 525L1242 530M1237 554L1256 554',
    '#542631',2.1);
  S('M1236 558L1258 558M1255 567L1263 566M1258 579L1274 579','#722d2e',1.8);
  S('M1251 510L1234 526L1242 532M1239 540L1237 551M1245 563L1248 577L1258 588L1284 594',
    '#ffe89c',2.8);
  // A line of curls is caught in the elastic beneath the copper goggles.
  const hair=P('M1290 451Q1264 459 1244 438Q1220 409 1245 380Q1253 352 1296 364Q1317 334 1355 356Q1412 325 1453 374Q1493 363 1520 420Q1560 432 1549 465Q1599 503 1555 544Q1569 576 1534 597Q1508 641 1457 615Q1403 655 1368 617L1390 593Q1350 582 1358 539L1334 520L1314 540L1315 492Z',
    G(1263,395,1498,570,'#ac5029','#853321','#462025','#2f1e2b','#612322','#201c2b'),pitch,3.8);
  hatch(hair,[1236,344,1571,637],457,'#a9503430',-9,28,2.1);
  const locks=[[1288,392,1.11],[1317,377,.92],[1378,384,1.2],[1433,388,1.07],[1461,412,1.21],[1504,424,.94],[1531,464,.79],[1509,485,1.14],[1541,521,.96],[1513,558,1.23],[1486,526,1.02],[1462,577,1.27],[1436,545,1.26],[1433,602,1.07],[1392,564,.82],[1422,473,1.38],[1459,469,.87],[1397,519,1.03],[1373,470,.92],[1335,429,1.08],[1377,425,1.28]];
  for(const [x,y,z] of locks){
    const warm=x<1435||y<420;
    group(()=>{
      P('M-25 -9Q-19 -37 6 -30Q39 -22 31 5Q28 21 5 24Q-20 27 -26 9Q-36 -2 -25 -9Z',
        G(-26,-13,28,14,...(warm?['#592932','#a4472b','#592328','#251e2b']:['#281927','#5e2a2a','#351c27','#1e1b29'])),
        '#221521',1.96);
      S('M-21 7Q-29 -10 -10 -15Q10 -17 13 -4Q14 5 6 8Q-4 12 -7 4Q-11 0 -7 -8Q-13 -2 -9 5Q-4 15 7 12Q24 6 21 -10',
        warm?'#d4753d':'#74372a',1.88);
      S('M-16 -23Q11 -34 23 -15M-27 4Q-15 25 6 23',
        warm?'#d97137':'#63332b',1.83);
      S('M-24 0Q-16 -17 5 -10M0 -3Q4 4 11 2','#331728',2);
    },x,y,r(-1.9,1.85),z);
  }
  S('M1242 391Q1251 347 1299 368Q1320 342 1350 358Q1420 332 1459 378M1472 377Q1514 379 1517 421',
    '#f7af4c',3.3);
  S('M1296 365Q1317 358 1342 367M1373 357Q1406 348 1431 369M1437 373Q1461 392 1463 409',
    '#ffe28a',1.71);
  P('M1290 454Q1328 459 1323 494Q1318 515 1331 525L1363 486L1368 463L1332 431Z',
    G(1296,446,1343,521,'#b15529','#612b28','#2b1d29'),pitch,2.3);
  // Her ear is between two projecting locks, not outside the hair mass.
  P('M1321 508Q1337 484 1351 507Q1357 535 1324 549L1314 532Z',
    G(1321,504,1347,537,'#d67539','#73332b','#4a2231'),pitch,2.2);
  S('M1324 518Q1334 497 1343 512L1338 527L1327 533L1324 526M1339 507Q1346 514 1339 528',
    '#57202b',2.4);
  rivet(1324,544,4.7);
  S('M1295 455Q1342 479 1313 513Q1295 538 1316 552Q1329 564 1323 579Q1319 585 1305 580','#3b1928',10);
  S('M1294 456Q1337 480 1310 512Q1293 539 1314 551Q1328 565 1321 575','#be6631',2.75);
  S('M1325 556Q1367 575 1342 602Q1334 610 1343 617Q1351 620 1353 611','#6b3029',4);
  // Copper frames with a near-vertical side buckle.
  P('M1253 416L1368 389L1449 406L1510 441L1534 465L1504 468L1440 437L1365 422L1268 447Z',
    G(1267,413,1514,448,'#a95f32','#65372c','#311b2a','#43212c','#181624'),pitch,3);
  S('M1342 399L1373 394L1440 408L1509 444M1346 415L1391 424L1440 433L1495 460','#b06c3a',1.85);
  P('M1410 397L1441 403L1437 436L1406 430Z',Au(1410,411,1439,424),pitch,2.35);
  P('M1418 407L1433 410L1431 428L1412 422Z','#432932',ink,2.4);
  L(1424,407,1422,419,'#eebb58',2.55);
  for(const [x,y,w,h,ang] of [[1235,446,17,28,-.45],[1291,428,34,38,.22]]){
    E(x,y,w+6,h+7,Cu(x-w,y-h,x+w,y+h),pitch,3.9,ang);
    E(x,y,w+1,h+1,Fe(x-w,y,x+w,y),pitch,2.4,ang);
    E(x,y,w-5,h-5,R(x-8,y-15,44,'#83a699','#2e5960','#1b2b37','#111b29'),pitch,2.3,ang);
    E(x-6,y-9,w*.51,h*.22,'#adc7a86f',null,1,-.33);
    S('M'+(x-w*.6)+' '+(y-h*.33)+'q0 -9 '+w*.66+' -14','#ffe99f',2.4);
    S('M'+(x-w*.31)+' '+(y+h*.66)+'q13 4 '+w*.55+' -3','#699388',1.85);
  }
  S('M1247 427Q1258 416 1260 421M1260 403Q1277 377 1312 393M1286 383L1300 385',
    '#ffd177',3.65);
  P('M1324 410Q1343 401 1356 409L1351 429L1330 434Z',Cu(1329,406,1351,433),pitch,2.2);
  rivet(1343,419,5.6,true);
  },-5,-2);
  // Collar and the tainted cloth of the apprentice's coat. Keep the seam
  // at the elbow continuous except for the loose loop of blue twill.
  P('M1242 624L1343 584L1431 592Q1511 625 1543 667L1486 693L1366 647L1271 684Z',
    G(1247,627,1522,638,'#9b805b','#443b38','#262632','#494946','#181924'),pitch,3.75);
  P('M1263 622L1333 591L1397 612L1502 649L1441 662L1352 637L1271 651Z',
    G(1253,616,1441,652,'#633127','#754334','#432027','#241928'),pitch,3);
  S('M1248 627L1335 590L1396 610L1493 647M1267 652L1347 632L1429 659',
    '#dc8c46',2.35);
  P('M1275 657Q1329 624 1400 671L1463 704L1501 1018H1204Q1231 858 1212 742Z',
    G(1225,714,1446,751,'#604339','#9b5335','#55282c','#291c2c','#341f28'),pitch,3.65);
  S('M1271 672L1372 681L1386 702L1400 899M1346 705L1340 912M1473 773L1463 919',
    '#2b1721',4);
  const sleeve=P('M1213 654Q1163 673 1159 729L1134 778Q1098 867 1049 912L1025 996L1223 1017L1242 954L1233 868L1254 826L1292 753Q1291 682 1213 654Z',
    G(1106,768,1261,800,'#563731','#947250','#666051','#333b43','#151822'),pitch,4);
  hatch(sleeve,[1055,651,1291,978],435,'#969c8351',7,-23,1.36);
  S('M1160 721Q1165 676 1218 660Q1271 675 1281 716M1151 789L1118 831L1137 831L1070 896L1047 939',
    '#e29453',2.85);
  P('M1141 781L1205 804L1211 738L1220 773L1246 739L1226 822L1215 832L1170 815L1157 838L1197 843L1227 872L1202 908L1195 875L1144 851L1111 849Z',
    '#232736b9');
  S('M1176 736L1188 778L1184 728M1159 785L1209 806L1224 798M1111 842L1159 850L1175 864M1179 856L1205 885L1200 907',
    '#191b27',3.15);
  P('M1105 854L1185 880L1178 900L1112 923L1090 891Z',
    G(1102,859,1177,906,'#815439','#473032','#1b1b2a'),ink,3.5);
  S('M1107 868L1133 879L1127 891L1164 897M1111 894L1134 892L1152 903','#322432',4.2);
  S('M1131 882Q1117 893 1124 899Q1133 913 1128 921M1137 891L1128 909','#4e8096',2.6);
  // Two straps hold her workshop key, away from her hands in this scene.
  P('M1411 659Q1461 668 1475 689L1422 910L1408 986L1354 965L1394 776Z',
    G(1390,709,1463,753,'#54342e','#2a1d28','#754333','#211724'),pitch,3.5);
  S('M1419 672L1402 777L1375 917M1463 685L1439 795L1416 875','#9f5c35',2.2);
  P('M1404 731L1455 744L1446 791L1396 777Z',Au(1401,743,1451,775),pitch,3.1);
  P('M1410 743L1445 752L1440 780L1404 770Z','#39212c',pitch,2);
  L(1427,744,1420,767,'#ffc079',3.1);
  B(1311,912,288,57,G(1302,912,1517,925,'#482526','#191722','#331f28','#111320'));
  S('M1312 913L1496 923L1604 912','#976541',2.6);
  E(1374,925,23,29,null,'#bb7738',5,-.4);
  P('M1370 950L1355 996L1376 1004L1389 992L1371 987L1384 956Z','#ae6b35',pitch,2.5);
}

function dust(){
  // Steam from below, lint in the light and dried droplets on the enamel.
  for(let i=0;i<118;i++){
    const x=r(465,1302),y=r(115,567),d=r(.28,1.15);
    E(x,y,d,d*.88,pick(['#ffd58167','#ffe9b695','#dcaf6770']));
  }
  for(const [x,y,a] of [[601,310,.69],[543,466,.2],[684,274,-.13],[868,193,.1],[984,359,-.3],[1168,408,.7],[1164,406,.7],[921,294,.9]]) {
    S('M'+x+' '+y+'q'+(3*a)+' 6 2 11','#ffd77182',1.42);
    E(x+2,y+13,1.44,2.1,'#ffdb8ea7');
  }
  wash(560,893,338,62,'#5d81934c',.16);
  wash(851,723,322,76,'#7f989225',-.27);
  wash(1016,701,268,74,'#c29b6221',.063);
  wash(330,728,174,113,'#7091922b',-.12);
  wash(935,446,202,117,'#f9c55019',-.43);
  wash(819,479,114,42,'#ffe59f21');
  wash(1201,502,140,105,'#ff9b4229');
  wash(781,238,101,64,'#94d4ba21');
  wash(805,300,231,173,'#ffd58c12');
  wash(853,148,147,94,'#fbb65d1f');
  B(0,0,1600,1000,G(0,0,0,1000,[0,'#090e1b5b'],[.22,'#17111800'],[.54,'#15141c00'],[.78,'#0e152132'],[1,'#0a0c1abb']));
  B(0,0,1600,1000,R(849,374,946,[0,'#120d1800'],[.33,'#14111b00'],[.57,'#10102326'],[.79,'#12112668'],[1,'#080c1dde']));
  B(0,0,1600,1000,G(0,0,1600,0,[0,'#060b1e83'],[.215,'#090e191c'],[.47,'#18172000'],[.73,'#16152411'],[1,'#09091c79']));
}
theHall();
banisters();
hangingLight();
seat();
clerk();
face();
shoulders();
holdBack();
foldedTape();
holdFront();
inspector();
mechanic();
dust();
finish('vesp_inquisitor_chamber',.69);
