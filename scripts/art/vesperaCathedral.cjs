/*
 * «Две минуты» · Behind the dial of the Cathedral of Gears, 23:58
 *
 * An original two-point illustration for Vaelen Loom. Purely local ink and
 * colour; no bitmap, font, external prompts or downloaded composition.
 * From the repository root: node scripts/art/vesperaCathedral.cjs
 * The coordinates in this file refer to the 1600 × 1000 final print.
 *
 * The clock is seen FROM BEHIND. From this side its hands approach XII from
 * the right. Through its lower panes the lights of the workers' district
 * are reflected in the canal, far below the floor where the decision is made.
 */
const { c, P, S, L, E, B, G, R, group, clip, brush, hatch, wash, r, pick, finish } =
  require('./ink.cjs')(0x233a58ab, 2);
const { PI, sin, cos, atan2, floor, hypot } = Math;
const tau=2*PI;
const shade='#121622', rim='#35232a', dark='#0c101b', bone='#ffebb3';
const brass=['#36232a','#8e5135','#dc9349','#ffde8a','#a35f32','#432633','#7a4331','#aa693e','#33232e'];
const iron=['#121622','#304151','#698184','#a5aba0','#38424d','#1b2130','#445157','#272938','#161a26'];
const yellow=(x,y,u,v)=>G(x,y,u,v,...brass), steel=(x,y,u,v)=>G(x,y,u,v,...iron);
const disk=(x,y,z,fill,edge,w)=>E(x,y,z,z,fill,edge,w);
const arc=(x,y,z,from,to,col,w=1)=>{
  c.beginPath();c.arc(x,y,z,from,to);c.strokeStyle=col;c.lineWidth=w;c.stroke();
};
function stud(x,y,z) {
  disk(x,y,z,G(x-z,y-z,x+z,y+z,'#ffd880','#a66637','#412632'),dark,z*.25);
  L(x-z*.59,y-z*.15,x+z*.13,y-z*.55,'#ffecb7',z*.2);
}
function lamp(x,y,z,col='#ffa53f'){
  wash(x,y,z*4,z*3.7,col+'4c');
  wash(x,y,z*1.6,z*1.5,col+'aa');
  disk(x,y,z*.4,'#ffe7a4');
}
function riverSide(x,y,w,h,near) {
  // High, narrow counting-houses of the Lower Hour. The two façades and
  // roof planes are independent to keep the lanes reading in perspective.
  const a=r(.25,.68)*w, q=r(.18,.7)*w;
  const wall=near?pick(['#243944','#354550','#45454a','#293442','#2b4350']):pick(['#59636a','#576573','#645c59','#535e66']);
  const roof=near?pick(['#182b39','#293342','#16303d','#36343e']):pick(['#334553','#43505d','#4e535b']);
  const bend=near?.2:.12;
  group(()=>{
    brush([[0,0],[a,3],[a,h],[0,h]],wall);
    brush([[a,3],[w,-w*bend],[w,h],[a,h]],near?'#172835':'#354553');
    brush([[0,0],[a*.62,-q],[w*.93,-q-w*bend],[w,-w*bend],[a,3]],roof);
    brush([[0,0],[a*.62,-q],[a,3]],near?'#314652':'#505d63');
    L(a*.62,-q,w*.93,-q-w*bend,near?'#779398':'#789097',near?1.4:.75);
    L(a*.62,-q,a,3,near?'#526a74':'#6b7d85',.75);
    B(.7*w,-q-.23*w,w*.084,.31*w,roof);
    B(.678*w,-q-.24*w,w*.13,w*.05,roof);
    for(let i=1;i<=5;i++){
      const v=h*i/6.3;
      for(let j=0;j<4;j++) {
        const px=a+(w-a)*(.09+j*.225);
        const py=v+1-(px-a)*bend;
        if(r()>.66) {
          B(px,py,w*.046,h*.056,pick(['#e4ad62','#a47448','#b99867','#d68351']));
          if(near && r()<.23)wash(px,py,w*.14,h*.12,'#ff98345c');
        } else B(px,py,w*.047,h*.056,near?'#0c1a28':'#344950');
      }
      if(near) {
        for(let j=0;j<3;j++){
          const px=a*(.13+j*.3);
          B(px,v,a*.12,h*.08,r()>.78?'#dab36d':'#1c303c');
          L(px,v+h*.085,px+a*.15,v+h*.085,'#576162',.5);
        }
        L(.5,v-2,a,v-1,'#667579',.63);
      }
    }
  },x,y);
}
function furnace(x,y,k){
  group(()=>{
    for(const [a,b,z] of [[12,80,.72],[45,50,.84],[68,1,1]]) {
      group(()=>{
        P('M-16 188L-8 9L-11 0H11L8 9L16 188Z',G(-14,0,13,0,'#556773','#7d827a','#364055','#293449'),shade,1);
        for(let i=0;i<5;i++)B(-10-i,i*32+7,20+2*i,4,'#273b48');
        for(let i=1;i<72;i++){
          const dx=-1.85*i+cos(i*.22)*4;
          const dy=-i*.89+sin(i*.18)*6;
          wash(dx+r(-7,1),dy+r(-9,6),12+i*.78,12+i*.28,i<26?'#2a394824':'#4457631d',.5);
        }
        E(0,0,10,3,'#ea9143',shade,1.3);
        wash(0,-3,19,23,'#f6794775');
      },a,b,0,z);
    }
    const factory=P('M-39 195V131L-12 103L0 117L29 90L47 106L70 75L92 96L111 95V194Z','#30404b',shade,1.6);
    hatch(factory,[-40,113,102,183],80,'#68878b65',0,8);
    for(let i=0;i<13;i++){
      const x=-34+i*11;
      B(x,136,6,25,pick(['#e5af62','#996145','#9f6b46','#4d5250']));
      L(x,148,x+6,148,shade,2);
    }
    wash(29,152,108,38,'#ff95451f');
  },x,y,0,k);
}
function spire(x,y,k) {
  group(()=>{
    P('M-26 355V109L-17 104V52L-11 44L-2 2L5 27L8 52L15 63V100L22 107V355Z',G(-22,0,23,0,'#627178','#384b5c','#233c49','#3b5055'),shade,1.6);
    S('M-18 51L-10 45L-1 0L14 56L0 65ZM-18 100L2 110L18 100M1 106V210','#7e9495',1.8);
    L(-2,16,-2,-26,'#223b47',1.3);
    P('M-2 -23Q5 -27 17 -16L-2 -13Z','#3c4250');
    for(let i=0;i<4;i++){
      const x=-14+i*7;
      B(x,70,3.8,22,i===2?'#cfa160':'#152936');
    }
    E(-5,131,12,15,'#edc586','#324752',4);
    S('M-7 121L-4 132L-11 136','#49545b',2.4);
    wash(-6,132,27,42,'#e9984b40');
  },x,y,0,k);
}
function city(){
  B(0,0,1600,1000,G(0,0,0,1000,[0,'#152c41'],[.18,'#456071'],[.29,'#789599'],[.40,'#b4b29b'],[.59,'#5d7986'],[.8,'#203744'],[1,'#162636']));
  // A break in the storm falls on the inspector and the half-hour district.
  wash(816,287,642,384,'#dee3bd83');
  wash(225,283,390,180,'#7594a698',.15);
  for(let i=0;i<75;i++){
    const x=r(-84,1752), y=r(-15,325);
    wash(x,y,r(96,312),r(15,76),pick(['#afd1cf24','#51647931','#293d4e4e','#cad5c72e']),r(-.21,.11));
  }
  for(let i=0;i<135;i++) {
    const x=r(-72,1710), y=r(56,283), w=r(33,258);
    P('M'+x+' '+y+'q'+(w*.25)+' -7 '+(w*.59)+' -5l'+w*.5+' -2q-'+w*.63+' 9 -'+w*1.09+' 7Z',pick(['#8aaba91a','#bdd4c513','#aabbb81c','#34516b20']));
  }
  // Slate hills and iron viaduct on the opposite bank.
  P('M0 245L123 229L248 242L285 224L360 237L437 227L505 254L704 250L825 233L957 248L1101 218L1199 219L1265 231L1457 199L1600 182V680H0Z','#526a75');
  P('M0 276Q163 238 303 284L487 253L624 269L714 271L927 256L1001 270Q1231 236 1395 271L1531 242L1600 246V694H0Z','#405965');
  for(let x=-15;x<1680;x+=r(8,24)){
    const y=243+r(-20,36)+sin(x*.005)*13;
    B(x,y,r(8,18),79,pick(['#50636e','#395461','#49616a']));
    if(r()<.1)B(x+2,y-r(8,32),4,44,'#4d6771');
  }
  wash(618,289,868,140,'#dcd5ac86');
  for(const [x,y,z] of [[82,179,.75],[284,117,.91],[469,181,.49],[762,163,.52],[1096,145,.73],[1301,119,.85],[1506,139,.65]])spire(x,y,z);
  for(let i=0;i<19;i++){
    const x=i*93-103, y=308+12*Math.sin(i*.27);
    S('M'+x+' '+(y+70)+'v-20q3 -80 93 -10v38','#40505b',10);
    L(x,y,x+94,y+1,'#2c4151',8);
    L(x,y-4,x+92,y-3,'#899891',1.4);
    if(i>0)lamp(x,y-7,1.6);
  }
  for(let j=0;j<3;j++)for(let x=-14;x<1604;){
    const w=r(26,46);
    riverSide(x,339+j*37+r(-20,10)+sin(x*.011)*13,w,r(72,114),false);
    x+=w-r(0,10);
  }
  furnace(326,188,1.13); furnace(1093,229,.93); furnace(1361,267,.74);
  wash(633,382,761,125,'#a4b7a688');
  wash(327,303,240,97,'#ae966d46');
  // The canal turns behind an arched gas main, then vanishes under the bridge.
  P('M-3 389Q245 380 453 414C652 448 687 522 865 512Q1259 427 1602 421V1000H0Z',
    G(0,400,0,980,'#61838b','#384f61','#233f4d','#182a3a'));
  for(let j=0;j<1600;j++) {
    const x=r(-17,1630);const y=r(494,973);
    L(x,y,x+r(2,26),y+r(-.6,.6),pick(['#adcac742','#182c4362','#97bbb64d','#739aa54e']),r(.3,1.9));
  }
  for(let j=0;j<12;j++){
    const x=j*160+51;
    for(let i=1;i<67;i++) {
      const px=x+r(-12,12),py=463+i*2.7;
      L(px,py,px+r(5,25),py,'#f4b16163',r(.3,2));
    }
  }
  // Stone quay aprons and warm workshop windows run down to the river.
  for(const [start,count,y] of [[-25,10,440],[895,12,484],[1168,9,522],[-47,6,555],[176,6,686],[779,10,760],[983,12,908],[-73,7,866]]){
    let x=start;
    const bankWidth=count*65;
    B(start,y+33,bankWidth,127,G(0,y+33,0,y+162,'#243744','#243c46','#182c37'));
    for(let j=0;j<count;j++){
      const w=r(57,98);
      riverSide(x,y+r(-28,17)+sin(x*.014)*28,w,r(119,168),true);
      x+=w*.84;
    }
    const last=Math.max(x,start+bankWidth);
    const quay=y+104;
    P('M'+(start-4)+' '+quay+'Q'+(last-103)+' '+(quay+7)+' '+last+' '+(quay-14)+'l18 42l-16 51H'+(start-2)+'Z',
      G(0,quay,0,quay+86,'#28414c','#1d333e','#203842'));
    L(start-5,quay,last,quay-8,'#718283',2.2);
    L(start-4,quay+8,last,quay-1,'#111f2f',5);
    for(let j=start+7;j<last-15;j+=24){
      const py=quay+5-10*(j-start)/(last-start);
      S('M'+j+' '+(py+36)+'q-4 -26 9 -26q10 0 9 26','#0a2031',5);
      if(j%3===0)lamp(j,py-4,2.4);
    }
    for(let i=0;i<60;i++){
      const px=r(start,last),py=r(quay+45,quay+106);
      L(px,py,px+r(5,31),py-.5,'#5674834a',1.2);
    }
  }
  // Canal lamp chain and iron towpath weave round a spur of warehouses.
  S('M-10 663Q175 547 414 636C603 745 782 592 935 633Q1120 677 1350 602L1619 590','#142536',25);
  S('M-10 654Q175 538 414 627C603 736 782 583 935 624Q1120 668 1350 593L1619 581','#9b9b7e',3.3);
  for(const [x,y] of [[74,611],[131,600],[185,596],[236,595],[308,603],[377,619],[439,644],[502,664],[566,671],[631,667],[704,652],[779,632],[838,622],[900,619],[962,628],[1021,633],[1087,636],[1149,631],[1219,620],[1291,607]]){
    L(x,y,x,y-19,'#162231',2);
    lamp(x,y-22,5);
    for(let i=0;i<13;i++)L(x+r(-6,2),y+17+i*3,x+r(3,10),y+17+i*3,'#cd774263',1.2);
  }
  wash(746,685,904,184,'#96b2b26c');
  B(0,0,1600,1000,G(0,0,0,990,'#10223228','#12273900','#24385423','#080f1e88'));
}
function wetGlass(){
  for(let i=0;i<1800;i++){
    const x=r(-5,1617), y=r(0,907), s=r(.21,1.4);
    group(()=>{
      P('M0 -3C1 -1 2.4 .9 1.2 2Q.3 2.8 -1 2C-2 1 -1 -.9 0 -3Z','#1b2e465d');
      S('M-1 .9Q-.6 2 .55 1.3','#c1e0e3c9',.61);
      if(s>1.1){
        const l=r(9,94);
        S('M0 -1Q2 -9 1 -17T2 -'+l,'#a5e0e545',.82);
        if(i%3===0)S('M-1 -1Q0 -7 -.5 -18T1 -'+l,'#13334d53',1.1);
      }
    },x,y,.11,s);
  }
  for(let i=0;i<155;i++){
    const x=r(90,1453),y=r(8,752);
    L(x,y,x+r(-21,-3),y+r(22,82),'#c5ecf33c',.75);
  }
  P('M398 -13L559 -20L72 629L60 463Z','#d4e0d70a');
  P('M870 -14L1020 -25L859 393L688 411Z','#c6d6c910');
  P('M1111 -20L1145 -20L891 460L884 465Z','#e7eff316');
}

function wheel(x,y,radius,n,offset,base,shadeFill,etched=false){
  group(()=>{
    const teeth=[];
    for(let i=0;i<n;i++)for(const [da,t] of [[-.5,.924],[-.27,.924],[-.21,1],[.21,1],[.27,.924]]){
      const a=(i+da)*tau/n;teeth.push([radius*t*cos(a),radius*t*sin(a)]);
    }
    const p='M'+teeth.map(pt=>pt.join(' ')).join('L')+'Z';
    const h=radius*.835;
    P(p+'M'+h+' 0A'+h+' '+h+' 0 1 0 '+(-h)+' 0A'+h+' '+h+' 0 1 0 '+h+' 0Z',base,dark,2);
    disk(0,0,radius*.9,null,shadeFill,radius*.024);
    for(let i=0;i<8;i++)group(()=>{
      const k=radius;
      brush([[-k*.079,0],[-k*.048,-h*.83],[-k*.083,-h],[k*.082,-h],[k*.039,-h*.83],[k*.07,0]],base,dark,1.9);
      L(-k*.063,-k*.21,-k*.035,-k*.73,shadeFill,k*.017);
      if(etched)stud(0,-k*.881,k*.02);
    },0,0,i*tau/8);
    disk(0,0,radius*.231,base,dark,2.4);
    disk(0,0,radius*.143,shadeFill,dark,2.2);
    disk(0,0,radius*.087,dark);
  },x,y,offset);
}
function dial(){
  const cx=529,cy=374;
  group(()=>{
    const perimeter=G(-408,-310,400,298,'#2c373e','#273141','#1b2735','#4f5553','#2f363c','#182434');
    const dialRing=G(-279,-330,274,338,'#455963','#202937','#252733','#404f58','#34383b','#1c2330');
    // Oblique iron mullions; triangular reliefs at the twelve hour stations.
    disk(0,0,448,'#95c5be0a',perimeter,47);
    disk(0,0,399,null,'#7ba3a240',65);
    disk(0,0,465,null,'#697d7b',6);
    disk(0,0,459,null,'#172431',5);
    disk(0,0,441,null,'#64635b',4.5);
    disk(0,0,436,null,'#131d2b',8);
    disk(0,0,430,null,'#ada37b',1.8);
    disk(0,0,417,null,'#1c2b35',4);
    disk(0,0,373,null,'#25323e',10);
    disk(0,0,366,null,'#939a83',2.8);
    for(const rad of [249,253,152])disk(0,0,rad,null,rad===249?'#8aaba183':'#24384695',rad===253?4:2.5);
    for(let i=0;i<60;i++)group(()=>{
      if(i%5===0){
        L(0,-366,0,-12,'#273b469c',6.5);
        L(-2,-366,-2,-12,'#91aba16b',1.45);
        P('M-28 -434H28L20 -411L12 -382L0 -352L-13 -382L-19 -406Z',dialRing,'#17212b',2.3);
        P('M-13 -424L0 -408L13 -424L0 -374Z','#9c804e','#232633',1.6);
        S('M-14 -426L0 -410L14 -426','#e0c591',2);
        P('M-9 -355L-1 -348L10 -355L3 -318H-2Z',perimeter,'#21313e',2.2);
        S('M-29 -372Q-5 -364 -3 -314M4 -314Q9 -370 28 -372','#263c45c9',3.3);
        S('M1 -316Q11 -301 0 -292Q-10 -300 1 -316Z','#263746',2.4);
        stud(0,-450,5.3);
      }else{
        P('M-5 -416H5L3 -384H-3Z',dialRing,'#293943',1);
        L(-3,-411,-2,-391,'#80928d',1.25);
        L(1,-441,1,-458,'#111a28',2);
        if(i%5===2)stud(-17,-450,3);
      }
    },0,0,i*tau/60);
    for(let i=0;i<12;i++){
      arc(0,0,428,i*PI/6+.044,(i+1)*PI/6-.064,'#9b7954',2.8);
      arc(0,0,369,i*PI/6+.018,(i+1)*PI/6-.026,'#65685d',2.4);
    }
    // A long minute hand and a broad short one, counterweights below the hub.
    group(()=>{
      P('M-7 58L-11 -98L-9 -140C-33 -166 -32 -193 -7 -209L0 -291L8 -210C31 -195 34 -164 8 -139L10 -100L7 58Z',
        G(-22,-45,15,-52,'#131e2d','#444544','#1d2730','#101a25'),shade,3);
      P('M0 -251L4 -190Q25 -174 0 -158Q-22 -174 -3 -190Z','#617776',shade,2);
      S('M-7 -26L-8 -150Q-29 -180 -7 -205L0 -268','#ae9a75',2);
      disk(0,64,16,'#202834',shade,2);
    },0,0,(12-(11+58/60))*tau/12);
    group(()=>{
      P('M-6 112L-12 103L-14 92L-6 67L-7 -192L-4 -253Q-33 -270 -5 -304L-8 -323L0 -409L8 -323L5 -304Q32 -270 4 -253L7 -192L6 67L14 92L12 103L6 112Z',
        G(-10,-160,12,-169,'#302f39','#634434','#2e3337','#1b2634'),shade,3);
      S('M-5 71L-5 -188L-1 -253Q-28 -271 -3 -301L0 -405','#c59b5d',1.9);
      P('M0 -293Q14 -278 0 -266Q-13 -278 0 -293Z','#a79569',shade,1.1);
      disk(0,116,22,'#1e2b37',shade,2.5);
      disk(0,116,12,'#4c5654','#111928',2.1);
      disk(0,116,4,'#a58155',shade,2);
    },0,0,2*tau/60);
    // Riveted brass hub and transverse escapement drive.
    disk(0,0,40,steel(-25,-22,27,19),shade,4);
    disk(0,0,31,yellow(-25,13,16,-24),dark,2.3);
    disk(0,0,23,'#2a3035',dark,2);
    for(let i=0;i<6;i++)stud(26*cos(tau*i/6),26*sin(tau*i/6),2.6);
    disk(0,0,14,G(-14,-9,12,10,'#deb67a','#885f42','#3e3033'),shade,2);
    P('M-5 -5L2 -7L7 -1L4 5L-4 6L-7 0Z','#3c3332',shade,1.6);
  },cx,cy);
  // Thin oily refractions from the gaslights reflected in the panes.
  for(let i=0;i<21;i++){
    const x=r(198,938),y=r(60,682);
    wash(x,y,3,r(53,113),'#c3d6c735',.09);
  }
  wash(516,304,380,396,'#95aaa922');
  wash(652,330,337,242,'#ffc07516');
}
function rib(x,y,k,side){
  group(()=>{
    const rock=G(-36,0,70,0,'#1b2430','#404d50','#242735','#111728','#38414a','#161c28','#272835');
    P('M-47 -50H49L42 106L33 47L47 262L39 333L40 753L53 778L58 828L73 954L70 1080H-69L-57 797L-44 780L-31 733L-36 233Z',rock,dark,6);
    for(let x=-28;x<=28;x+=19){
      B(x,-12,9.5,923,steel(x,0,x+9,0));
      L(x+6,53,x+5,590,'#77929262',1.7);
    }
    P('M-63 66Q6 13 61 46L60 118Q12 138 -55 126Z',steel(-41,13,54,10),shade,3);
    for(const y of [63,76,108,350,364,653,698,818]) {
      B(-44,y,91,9,yellow(-47,1,39,2));
      L(-44,y+8.5,47,y+9,dark,3.8);
    }
    for(let j=0;j<4;j++) {
      const px=12+j*23;
      S('M'+px+' 430C'+px+' 221 '+(px+72)+' 39 '+(px+282)+' -86',j%2?'#425059':'#171e2b',j%2?7:28);
    }
  },x,y,0,k*side,k);
}
function ribs(){
  // Side aisles recede behind the clock. An open lancet at right frames
  // the canal, a second skyline and the inspector's rain-slick shoulder.
  rib(43,-64,1.21,1);
  rib(1473,-15,1.11,-1);
  rib(1555,-163,1.33,-1);
  for(let i=0;i<3;i++){
    const x=1044+i*21;
    L(x,-60,x+15,758,i===2?'#6c6860':'#172431',i===0?19:8);
  }
  P('M1063 -11H1440V103C1399 32 1311 15 1261 28C1170 65 1121 90 1078 270Z',
    G(1094,0,1396,129,'#1d2b36','#14202e','#303746'),dark,3);
  S('M1085 328Q1082 106 1264 35Q1420 99 1438 266','#2e454b',14);
  S('M1094 320Q1098 106 1264 41Q1422 112 1434 293','#13212e',5);
  S('M1117 755V419Q1099 210 1191 151Q1260 211 1256 401V655M1264 773V463Q1257 232 1333 153Q1426 224 1415 441V728','#29414b',8);
  S('M1105 338Q1110 192 1190 144Q1268 191 1259 332M1256 374Q1260 208 1331 146Q1424 212 1421 351','#83948b',1.9);
  L(1261,44,1266,637,'#253544',8);
  L(1090,309,1464,292,'#203744',7.4);
  L(1102,312,1462,297,'#879c93',1.7);
  for(const z of [56,42,18])disk(1262,135,z,null,z===56?'#203241':'#2e4654',z===18?3:6);
  for(let j=0;j<4;j++)group(()=>{
    P('M-7 -34L0 -43L7 -34L0 -22Z','#aa935f','#20313d',1.9);
  },1262,135,tau*j/4);
  B(0,0,1600,1000,G(0,0,1600,0,[0,'#080e20bc'],[.19,'#14213910'],[.42,'#10213300'],[.68,'#131f3309'],[.91,'#1522375c'],[1,'#0c1022af']));
}
