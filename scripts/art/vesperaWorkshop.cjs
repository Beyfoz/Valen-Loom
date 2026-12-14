/*
 * The watchmaker's last shift · Веспера, Бронзовая улица
 *
 * Original pen-and-wash scene. Run from the repository root with Node and
 * @napi-rs/canvas (0.1.100). No imported drawings, bitmaps or fonts.
 * node scripts/art/vesperaWorkshop.cjs
 *
 * Working surface 3200 × 2000, delivery 1600 × 1000. Coordinates are in the
 * latter. Keep the table movement, wrist, paper and sleeve in the phone crop.
 * Separate plates, back to front: cold street, rain panes, doorway, strongbox,
 * joinery, gas lamp, clock under repair, Vane in his chair, scorched telegram.
 */
const { c, P, S, L, E, B, G, R, group, clip, brush, hatch, wash, r, pick, finish } =
  require('./ink.cjs')(0x71d53ca8, 2);
const { PI, sin, cos, atan2, floor, hypot } = Math;
const tau=2*PI, ink='#151722', umber='#291c20', pitch='#100f17', lit='#ffe2a1';
const metal=['#392629','#9b5434','#efad58','#ffe7a3','#905034','#4c3030','#8c6844','#c37c3a','#40242a'];
const cold=['#191822','#455264','#85959a','#aeb6ae','#3f4950','#292634','#696569','#303343'];
const gold=(x,y,u,v)=>G(x,y,u,v,...metal);
const steel=(x,y,u,v)=>G(x,y,u,v,...cold);
const circle=(x,y,d,fill,edge,w)=>E(x,y,d,d,fill,edge,w);
const rim=(x,y,z,from,to,col,w=1)=>{
  c.beginPath(); c.arc(x,y,z,from,to); c.strokeStyle=col; c.lineWidth=w; c.stroke();
};
function box(x,y,w,h,fill,stroke=ink,weight=1.5,rad=0) {
  c.beginPath(); c.roundRect(x,y,w,h,rad);
  if (fill) { c.fillStyle=fill; c.fill(); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=weight; c.stroke(); }
}
function screw(x,y,d,rot=0) {
  circle(x,y,d,G(x-d,y-d,x+d,y+d,'#ffe899','#b47942','#51312b'),pitch,1);
  L(x-d*.76*cos(rot),y-d*.76*sin(rot),x+d*.76*cos(rot),y+d*.76*sin(rot),ink,Math.max(.7,d*.31));
}
function drip(x,y,s,shade,light) {
  group(()=>{
    P('M0 -3C1 -1 2.4 .9 1.2 2Q.3 2.8 -1 2C-2 1 -1 -.9 0 -3Z',shade);
    S('M-1 .9Q-.6 2 .55 1.3',light,.6);
  },x,y,0,s);
}
function gear(x,y,d,teeth=24,spokes=5,rot=0,paint=metal,stroke=1.4) {
  group(()=>{
    const pts=[];
    for (let i=0;i<teeth;i++) {
      for (const [phase,rad] of [[-.5,.91],[-.26,.91],[-.20,1],[.18,1],[.25,.91]]) {
        const a=tau*(i+phase)/teeth;
        pts.push([cos(a)*d*rad,sin(a)*d*rad]);
      }
    }
    const grd=G(-d,-d*.6,d,d,...paint);
    brush(pts,grd,pitch,stroke);
    circle(0,0,d*.81,null,umber,.95);
    circle(0,0,d*.74,'#2d2526',ink,stroke);
    for(let i=0;i<spokes;i++) group(()=>{
      P('M-.04 -.74L.066 -.74L.088 -.19L-.08 -.19Z',grd,ink,.028);
      L(-.026,-.695,-.052,-.23,'#ffe49aa0',.016);
    },0,0,i*tau/spokes,d);
    circle(0,0,d*.245,grd,pitch,stroke);
    screw(0,0,d*.127,.65);
    rim(0,0,d*.84,3.54,5.21,'#ffeeb586',1.25);
  },x,y,rot);
}
function cabinetHandle(x,y,s=1) {
  group(()=>{
    E(0,0,29,8,gold(-26,-6,26,6),ink,1.8);
    screw(-22,0,2.1,.4); screw(22,0,2,-.55);
    E(0,5,11,8,'#412422',ink,1.7);
    E(0,8,13,9,G(-3,-1,1,16,'#f8cb78','#98552f','#442621','#b47840'),ink,1.4);
    S('M-10 5Q-4 -1 6 3','#ffd68a',1.2);
  },x,y,0,s);
}
function filament(x,y,a,n,col) {
  for(let i=0;i<n;i++) {
    const k=r(-.2,.2),u=x+r(-2,2),v=y+r(-1,1),len=r(7,28);
    L(u,v,u+cos(a+k)*len,v+sin(a+k)*len,col,r(.5,1.1));
  }
}
// Outside: the same layered roofs, lit viaduct and clock-tower silhouette as
// the airship harbour. Street lights are kept cooler than the inspector's lamp.
function outside() {
  B(0,0,1600,1000,G(40,0,700,780,'#22212d','#463032','#100f18'));
  B(445,-20,826,454,G(710,-20,705,395,'#323f5e','#7586a0','#d3c4b8','#978786','#6d696b'));
  wash(805,200,395,195,'#ffd9a45b');
  for(let i=0;i<155;i++) {
    const x=r(438,1246),y=r(10,265),w=r(15,107);
    E(x,y,w,w*r(.12,.37),pick(['#b3c5cd13','#e0edf21c','#34395b0c','#666b901d']),null,0,-.08);
  }
  for (let layer=0;layer<3;layer++) {
    const wall=['#7e7b85','#505361','#353845'][layer];
    const roof=['#646779','#414554','#222535'][layer];
    const unit=1+layer*.45;
    for(let x=452;x<1245;) {
      const w=r(16,54)*unit, y=227+layer*55+r(-53,42);
      B(x,y,w+1,430-y,wall);
      const tip=y-r(12,48);
      brush([[x-2,y+2],[x+w*.31,tip],[x+w*.86,tip],[x+w+2,y+2]],roof,roof);
      L(x,y+3,x+w,y+3,'#212439cc',1.4);
      if(r()<.7){
        const sx=x+w*.74;
        B(sx,tip-16,6,18,roof); B(sx-1,tip-17,8,3,wall);
        for(let i=0;i<13;i++) E(sx+1-i*2.85,tip-17-i*2,3+i*1.6,4+i*.44,'#70717f1b');
      }
      for(let xx=x+6;xx<x+w-5;xx+=10*unit) for(let yy=y+10;yy<425;yy+=14*unit){
        box(xx,yy,3.4*unit,6.6*unit,r()<.29?'#e4ac68':'#23273999',roof,.7,1);
        if(layer) L(xx,yy+2.6*unit,xx+3*unit,yy+2.6*unit,roof,.6);
      }
      x+=w;
    }
  }
  function turret(x,y,s) {
    group(()=>{
      brush([[-26,176],[-26,1],[-32,-5],[-29,-15],[0,-92],[28,-16],[31,-5],[25,1],[27,176]],'#494b5b','#34374b',2);
      brush([[-27,-15],[0,-92],[0,-15]],'#737789');
      L(0,-106,0,-85,'#383948',1.6);circle(0,-96,3,'#d7ad6f');
      for(const dx of [-28,-17,17,28]) L(dx,-8,dx,-35,'#45495c',2);
      for(const level of [-13,-5,2,57,62,107]) B(-30,level,60,3,'#2b3348');
      circle(0,30,22,'#36374b','#222535',1);
      circle(0,30,17,'#deb379','#89847f',2);
      for(let i=0;i<12;i++)L(cos(i*PI/6)*13,30+sin(i*PI/6)*13,cos(i*PI/6)*16,30+sin(i*PI/6)*16,'#514953',1);
      S('M-9 24L0 30L3 15','#34363f',1.6);
      for(let i=-1;i<=1;i++) {
        box(i*14-4,69,8,30,'#a89373','#262d3c',1,4);
        L(i*14,71,i*14,99,'#4b4c58',1.6);
      }
      L(-23,3,-23,174,'#a1958a',1.7);
    },x,y,0,s);
  }
  turret(974,129,.84); turret(1098,199,.62);
  // Iron roofs and steam exhausted into the valley.
  for(let i=0;i<110;i++) {
    const x=r(451,1215),y=r(251,383);
    E(x,y,r(6,87),r(2,15),'#b2b6b81d',null,0,r(-.22,.04));
  }
  for(const [x,y,t] of [[587,135,13],[629,91,9],[1063,222,10],[1123,189,12],[699,176,7]]) {
    B(x,y,t,408-y,G(x,y,x+t,y,'#342f40','#72616a','#383948'));
    B(x-2,y,t+4,6,'#373849');
    for(let i=0;i<40;i++) {
      const q=i*.7;
      E(x+t/2-i*3.1+r(-6,6),y-i*3.3,4+q,q*.58+5,pick(['#40465b24','#59647c28','#b0afbb2d']),null,0,-.35);
    }
  }
  // Rain-black glass, little channels and broken reflected gaslight.
  B(445,-20,810,445,G(450,55,1238,70,'#112438d2','#7894a834','#55829128','#17384489'));
  for(let i=0;i<540;i++){
    const x=r(456,1221),y=r(-25,420),length=r(4,58),a=r(.09,.22);
    L(x,y,x-a*length,y+length,pick(['#e4f0e445','#c4e7ef30','#272f442a']),r(.28,1.12));
    if(i%5===0)drip(x-a*length,y+length,r(.55,1.9),'#25334268','#dbeefabe');
  }
  for(let i=0;i<14;i++){
    let x=r(470,1160),y=r(-30,277),len=r(49,182);
    for(let z=0;z<len;z+=7) {
      const x2=x+r(-1.7,1.1);
      L(x,y,x2,y+7,'#16233454',1.8);
      L(x+1.6,y,x2+1.6,y+7,'#dae9e83f',1.15);
      x=x2;y+=7;
    }
    drip(x,y,1.38,'#22344d99','#e6fbfade');
  }
  wash(642,248,112,190,'#ffc47143');
  wash(907,184,58,150,'#fff5d92b',.08);
  // Glazed arch: tracery is structural, not a row of floating ornaments.
  for(const [x,w] of [[462,23],[548,12],[703,15],[920,15],[1049,15],[1178,18]]){
    B(x-3,-20,w+6,454,'#100f1c');
    B(x,-20,w,453,G(x,0,x+w,0,'#805846','#362a30','#1b1b2b','#465061'));
    L(x+w-1,0,x+w-1,430,'#8294a0',1.2);
    L(x+2,0,x+2,430,'#1b1a25',1.3);
  }
  for(const y of [83,304]) {
    const p='M451 '+y+' L1206 '+(y+11);
    S(p,pitch,14); S(p,'#42373d',9);S(p,'#171926',4);
    L(456,y-5,1208,y+6,'#9b9091',1.4);
  }
  // Faceted jewel panes along the transom and leaded rails.
  for(const [x,w] of [[481,66],[558,145],[717,203],[934,115],[1064,113]]){
    const y=82+(x-451)*.015;
    group(()=>{
      const k=w/2;
      P('M0 0 L0 -53 Q40 -49 50 -11 Q59 -47 100 -53 L100 0 Q77 -6 50 -11 Q15 -5 0 0Z',
        '#5b3b336b','#1b2030',2.2);
      P('M50 -78 L67 -43 L50 -9 L33 -43Z','#a96b426e','#25212f',2);
      P('M50 -61 L58 -43 L50 -27 L42 -43Z','#dbc47c83','#3e3b46',1.6);
      S('M0 47 Q14 8 50 0 Q87 10 100 47','#26232f',2.5);
      S('M-1 48Q13 11 50 1 Q86 11 99 48','#a3acaa85',.75);
    },x,y,0,w/100,1);
  }
  for(const x of [515,628,816,992,1120]) {
    L(x,312,x,413,'#2b2c3b',2.3);
    brush([[x,308],[x+13,333],[x,360],[x-13,333]],'#ae793258','#282634',1.7);
  }
  B(450,385,788,25,G(465,385,465,410,'#ae8260','#554237','#271e26','#513226'));
  L(455,398,1223,403,pitch,3);
  // Dim wood panelled right wall.
  B(1192,0,408,440,G(1192,175,1600,120,'#453135','#2b222b','#171721'));
  for(let x=1215;x<1630;x+=65){
    B(x,0,8,407,'#392b2c');L(x+7,0,x+7,407,'#191a23',2.4);
    B(x+9,0,2,403,'#79543f');
  }
  for(const y of [78,186]) {
    B(1195,y,420,22,G(1200,y,1200,y+22,'#795038','#33242a','#140f17'));
    for(let i=0;i<8;i++){
      const x=1204+i*50;
      box(x,y+23,48,68,'#382528',ink,2,1.5);
      box(x+5,y+29,37,43,'#251d25','#714533',1.6,2);
      cabinetHandle(x+23,y+53,.49);
    }
  }
  for(const x of [1227,1272]) {
    B(x,0,27,309,gold(x,0,x+27,0));
    for(const y of [35,126,217]){
      box(x-6,y,38,19,gold(x-6,y,x+29,y),ink,2,3);
      L(x-7,y+6,x+33,y+6,umber,1.7);
      L(x-5,y+9,x+31,y+9,'#e1a563',1);
    }
  }
  B(1190,0,410,343,'#0c132255');
}
function entrance(){
  B(0,0,472,616,G(3,10,430,330,'#130f1b','#2d2731','#45343a','#252634'));
  // An angled shaft of reflected light on wet stone behind the apprentice.
  P('M31 -19L356 88L351 589L51 643Z',G(45,50,341,443,'#252537','#6b7b92','#b6ad98','#535f6e','#211d2b'),pitch,5);
  for(let i=0;i<17;i++) {
    const y=30*i;
    L(58,y,355,y+18,'#28334848',1.8);
    for(let j=0;j<4;j++) {
      const x=58+(i%2)*37+j*84;
      L(x,y+3,x,y+34,'#1b243444',1.4);
    }
  }
  for(const x of [72,99]) {
    B(x,0,18,560,G(x,0,x+18,0,'#1b2029','#43404a','#737e80','#333442'));
    for(let s=0;s<5;s++) box(x-3,s*113,24,12,'#66544b',ink,2,1.8);
  }
  P('M85 366L203 340L348 399L346 578L78 602Z','#313342');
  for(let i=0;i<10;i++) L(84,393+i*18,325,393+i*28,'#716960',3);
  P('M11 290L331 376L326 414L43 316Z','#342631',ink,3.8);
  L(21,291,331,377,'#ad8664',2);
  B(292,0,174,534,G(292,0,465,0,'#201923','#4f3c38','#2e2430','#664435','#211722'));
  for(const x of [304,316,337,439])B(x,0,5,542,'#181724');
  P('M0 0H464V52L320 123L297 102Q135 68 0 42Z','#1a1722',pitch,4);
  L(6,23,317,102,'#755040',3.3);
  B(0,0,76,659,G(0,112,86,125,'#10101b','#30222b','#100f1b','#3e2e33'));
  for (const x of [21,33,64,69]) L(x,0,x,651,'#15141c',2);
  wash(210,264,172,267,'#e1ba7451');
  // Heavy case behind the open locking door. The shelves stop at the dark
  // empty upper slot: the missing tube is deliberately not on the bench.
  box(335,111,181,292,G(330,106,481,386,'#6f614f','#253036','#121822'),pitch,4,8);
  box(342,120,165,274,'#1c252b','#877157',1.5,4);
  box(352,134,144,238,'#514538',pitch,4,3);
  box(364,146,119,212,G(361,157,486,338,'#0e111c','#211a1a','#4c3726'),ink,3,2);
  for (const y of [156,220,295,352]) {
    B(364,y,118,7,G(366,y,477,y,'#2d2828','#90734a','#342623'));
    L(365,y+6,482,y+6,pitch,2);
  }
  for (let i=0;i<4;i++){
    const x=375+i*17;
    for(let j=0;j<3;j++)
      E(x+j*2,337-j*4,11,3.2,gold(x-11,335,x+9,337),pitch,1);
  }
  for(const x of [348,502])for(const y of [127,187,269,352,381])screw(x,y,3.4,.15*y);
  P('M358 132L462 164L456 399L354 372Z','#262027',pitch,4);
  const door=P('M345 133L442 164L436 397L343 370Z',G(347,159,444,393,'#4e4b46','#2c3435','#453834','#57452c'),pitch,3);
  hatch(door,[353,142,443,390],180,'#0d121945',-2,11,1.3);
  S('M353 144L435 171L429 385L350 364Z','#b48a52',2.2);
  S('M360 156L428 177L422 373L357 353Z','#16191f',2.5);
  S('M443 167L437 394M450 169L444 395','#74533d',1.5);
  for(const y of [176,307]){
    box(337,y,23,38,gold(337,y,360,y),pitch,2.1,3);
    for(const dy of [7,24,31])L(338,y+dy,359,y+dy,'#2b2023',1.8);
  }
  for(const y of [187,266,344]) box(454,y,15,12,steel(454,y,454,y+12),pitch,1.5,2);
  group(()=>{
    circle(0,0,40,gold(-42,-40,42,37),pitch,3);
    circle(0,0,33,'#171c27',umber,1.7);
    for(let i=0;i<32;i++) {
      const a=i*tau/32,d=i%4?28:25;
      L(cos(a)*d,sin(a)*d,cos(a)*32,sin(a)*32,'#dfba75',1);
    }
    circle(0,0,23,gold(-21,-3,25,5),pitch,2);
    circle(0,0,17,'#51312d',ink,2);
    rim(0,0,18,3.58,5.4,'#deb575',1.6);
    L(4,-11,0,0,lit,2.3);
  },391,226,.23,.7,.98);
  group(()=>{
    circle(0,0,21,gold(-15,0,15,5),pitch,2);
    for(let i=0;i<3;i++)group(()=>{
      box(-5,-41,10,36,gold(-5,-30,5,-30),pitch,1.9,3);
      circle(0,-42,7,gold(-6,-46,6,-36),pitch,2);
    },0,0,i*tau/3,.82);
    circle(0,0,12,gold(-10,1,13,1),pitch,1.7);screw(0,0,5,.85);
  },392,310,.69,.8,1);
  B(317,0,148,413,'#17162522');
}
function apprentice(){
  // Cathode blue rim on the doorway side, copper lamp edge on the nose and
  // throat. The adjustable wrench hangs from her hand, not raised as a weapon.
  group(()=>{
    const hair=G(116,155,250,283,'#1b1823','#3d2329','#712f23','#42232a','#1a1924');
    const skin=G(191,205,272,236,'#462834','#955b46','#e4a866');
    const leather=G(119,200,270,438,'#3e2b33','#352332','#783c2b','#241b29');
    const linen=G(80,233,269,382,'#a4a4a0','#4a5260','#8c7557','#453539');
    // Back of her gathered hair and a stray curl over the raised collar.
    P('M119 215C83 211 93 183 107 181C87 164 94 147 115 147C113 130 134 125 149 130Q180 98 210 125Q239 122 248 151L229 207L204 248L142 269Q103 277 104 252Q84 238 107 232Z',hair,pitch,3);
    for (let i=0;i<15;i++) {
      const x=r(105,158),y=r(144,240);
      S('M'+x+' '+y+'q-14 3 -8 16q9 12 16 1q2 -7 -5 -8q-8 3 -3 8',pick(['#9b583e','#231622','#714332']),r(.8,2.4));
    }
    S('M113 144C89 141 87 169 105 182Q83 190 96 213M99 243Q98 282 135 261','#b28064',1.3);
    P('M151 230L189 193L214 213Q193 235 215 266L174 279L138 245Z',skin,ink,2.4);
    // Her far sleeve rests against the jamb.
    P('M194 265Q239 266 243 291Q257 327 274 368L263 410L241 428L226 412L208 342L193 315Z',linen,ink,2.5);
    S('M231 296L243 346L233 341L258 380L240 366M241 311L235 330M265 365Q255 374 248 392','#302633',2);
    P('M167 397L225 385Q253 399 256 502L271 573L98 575L115 459L129 405Z',G(110,443,246,474,'#282432','#151721','#393039','#171622'),pitch,2.8);
    const waist=P('M137 238L169 249L181 269L209 249Q235 287 245 307Q257 331 239 347L227 393L247 430L195 449L175 426L106 445L124 376L114 291Z',leather,pitch,3);
    hatch(waist,[113,265,215,443],142,'#110e1860',-3,18);
    P('M144 236L160 244L210 276L219 315L171 281Z',linen,pitch,2);
    P('M154 247L161 275L200 287L187 295L216 341Q222 316 209 286L191 269Z','#633934',ink,1.7);
    S('M148 242L162 275L196 286M194 299L211 326M214 339L211 389L202 434','#d98b4d',1.8);
    for(let y=330;y<430;y+=17)screw(213-(y-330)*.06,y,2.7,.32);
    P('M119 380L225 385L232 410L114 408Z','#36202a',ink,2.2);
    box(187,385,29,25,'#473039','#da9453',2,3);
    L(206,395,218,395,lit,1.8);
    for(let i=0;i<4;i++)circle(182-i*13,397,2.3,'#ac754d',pitch,1);
    for(let i=0;i<3;i++) {
      const x=114+i*14;
      L(x,369,x-6,434,ink,5);
      L(x,369,x-6,434,i===1?'#bd834a':'#67656a',2.3);
    }
    P('M108 389L160 395L154 445L94 432Z','#5d382e',pitch,2.6);
    S('M107 397L154 401L143 417L112 412Z','#a26a43',1.5);
    screw(126,412,3.2);
    // Wrench and grip in front of her vest.
    group(()=>{
      P('M-8 78L-8 -56L-17 -65L-17 -86L-6 -100L-2 -81L8 -77L13 -92L21 -83L21 -61L8 -52L8 78Q0 93 -8 78Z',steel(-13,10,15,8),pitch,2.8);
      box(-13,-66,30,9,'#927054',ink,1.3,1);
      L(-4,-49,-4,68,'#b5b3a5',1.5);
      circle(0,75,4,'#181924',ink,1.2);
    },258,405,.32,.94);
    const arm=P('M140 257Q111 251 102 278Q90 309 110 359L102 374L115 386L117 397Q134 420 183 416L235 414L244 387L196 362L176 350L158 311L168 294Z',linen,pitch,3);
    hatch(arm,[92,264,244,413],139,'#25243360',6,11,1.1);
    P('M107 350L120 330L109 279L138 323L144 302L151 337L177 351L167 367L189 389L160 371L139 406L119 391L130 372Z','#2222326a');
    S('M103 279Q90 296 109 349M114 355L106 372L118 388','#c0c6b7',1.9);
    S('M117 391L154 360L140 367L163 336M132 367L144 355M125 344L141 349M172 371L182 364M162 414L175 398M188 403L197 371','#292230',2);
    P('M193 365L235 380L227 418L186 414L181 397Z','#8c816e',pitch,2.5);
    S('M184 407L221 413L227 383','#cfb486',1.6);
    screw(209,397,3);
    P('M232 385Q244 374 255 376L265 382L274 381L277 389L274 397L270 403L265 412L252 417L229 408Z',skin,pitch,2);
    S('M243 387L263 397L275 393M253 394L250 405L264 410M243 396L241 403L252 414M256 382L264 386L271 383','#542c29',1.5);
    L(253,378,263,383,'#f8c779',1.9);
    // Downward profile and goggles raised clear of the eyes.
    P('M160 163Q197 135 227 152Q240 159 242 176L238 191L245 211L235 214L233 222L227 231Q225 241 217 239L193 229L179 215L170 201L154 193Z',skin,ink,2.6);
    P('M172 174L204 171L225 188L232 196L223 198L203 199L196 209L212 235L187 225L170 208Z','#613434b0');
    S('M212 183Q225 181 233 190M214 193Q225 198 232 195M217 194L217 199M230 210L235 212M220 218L230 220L232 218M222 223L227 224','#2a1e2b',1.7);
    S('M241 180L238 191L245 211L238 212M229 229L225 237L217 238','#fad191',1.4);
    P('M228 153Q215 167 193 175L187 194Q174 184 173 198L178 214Q155 212 144 236C109 205 123 161 149 147Q188 117 228 153Z',hair,pitch,2.5);
    S('M191 173Q168 178 180 201C191 222 162 231 167 211M151 165Q121 178 139 201Q148 215 134 218M195 166Q182 183 189 200Q197 216 185 217','#aa5940',2.5);
    S('M142 161L184 145L235 157','#201728',13);
    S('M142 159L184 143L235 155','#744034',6);
    for(const [x,y,a,b] of [[225,148,14,16],[195,147,17,18]]) {
      E(x,y,a+4,b+4,gold(x-a,y-b,x+a,y+b),pitch,2.2,.2);
      E(x,y,a-2,b-2,G(x-7,y-14,x+4,y+11,'#899f97','#3a585d','#273444'),ink,1.7,.2);
      S('M'+(x-8)+' '+(y+1)+'q1 -9 11 -10','#f8db94',2);
    }
    S('M243 168Q262 163 252 185Q247 195 253 197M188 117Q230 111 240 147','#b96b43',1.8);
    S('M124 144Q132 123 153 126Q168 111 204 117','#e59b5f',1.4);
  },-5,32,0,1.02);
  B(0,0,318,604,G(0,0,315,40,'#0b102164','#19162913','#10152730'));
}
