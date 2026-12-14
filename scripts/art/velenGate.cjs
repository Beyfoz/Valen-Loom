/**
 * The gatekeeper is not a living man. A light behind a rain-soaked
 * toll grille is his entire performance. 1600 × 1000, Velen, plate III.
 * From the repository root: node scripts/art/velenGate.cjs
 */
const {c,P,S,L,E,B,G,R,group,clip,brush,hatch,wash,r,pick,finish} = require('./ink.cjs')(0x1964237b);
const black='#090f17', bronze='#d5a467', crust='#cedacf', cold='#304748';
const pair=fn=>{fn();group(fn,1600,0,0,-1,1)};
const vert=(y,h,...colors)=>G(0,y,0,y+h,...colors);
const metal=(x,w)=>G(x,0,x+w,0,'#2b2b2b','#547069','#ad8861','#7a583b','#483526','#162426');
const ledge=(y,h)=>vert(y,h,'#efd2a5','#916341','#537066','#313932','#684c38','#152226');
const rock=(x,w)=>G(x,0,x+w,0,'#121b24','#283841','#405056','#30424a','#101d26');
const corner=(x,y,w,h,t)=>'M'+(x+t)+' '+y+'h'+(w-2*t)+'l'+t+' '+t+'v'+(h-2*t)+'l-'+t+' '+t+'H'+(x+t)+'l-'+t+' -'+t+'v-'+(h-2*t)+'Z';
function stud(x,y,a) {
 E(x+1,y+3,a+2,a+3,'#060d18ae');
 E(x,y,a,a,R(x-a*.35,y-a*.48,a*1.35,'#f8deb4','#ad8054','#473b32','#112427'),black,1.4);
 S('M'+(x-a*.72)+' '+y+'q1 -'+(a*.75)+' '+(a*.9)+' -'+(a*.77),'#fccd88ba',1.4);
 E(x-a*.35,y-a*.46,a*.18,a*.09,'#f8f2d1');
}
function etch(path,bb,n) {
 hatch(path,bb,n,'#0d202696',-5,14,1.2);
 hatch(path,bb,n*.6,'#ffe7ba65',-4,9,.95);
 clip(path,()=>{
  for(let i=0;i<n/2;i++) {
   let x=r(bb[0],bb[2]),y=r(bb[1],bb[3]),k=r(.4,4);
   E(x,y,k,k*.73,pick(['#101f24ab','#c8dad139','#709589b7','#c5b88259','#203e3ca9']),null,0,r(0,3));
  }
 });
}
function salt(x,y,spread,weight) {
 for(let i=0;i<weight;i++) {
  let a=x+(r()+r()-1)*spread, b=y+(r()+r()-1)*spread*.33;
  if(r()<.1) L(a,b,a+r(-1,1),b+r(12,65),'#cfebd553',r(.3,2));
  E(a,b,r(.6,6),r(.5,4),pick(['#b2c7ba8a','#cee2dc95','#e1e6dba2','#b1c8b38f','#8eb1ab95']),null,0,r(-.8,.8));
 }
}
function tear(x,y,n) {
 L(x,y,x-1,y+n,'#080d17b3',3);
 L(x-1,y,x-2,y+n,'#e1eadab8',.8);
 group(()=>{
  P('M0 -19 Q-3 -8 -6 -3 C-10 9 8 10 5 0Z',vert(-13,22,'#697c7f87','#182831ba','#b9cecc'),black,1);
  S('M-3 -5 Q-6 2 -3 3','#e6fbffa8',1.8);
 },x-1,y+n);
}
function wall(){
 B(0,0,1600,1000,rock(0,1600));
 // Black iron door, edges folded and hammered; no false light in its seams.
 for(let i=0;i<14;i++){
  const x=119*i-33;
  B(x,0,118,1000,rock(x,119));
  L(x+1,0,x+1,1000,black,4); L(x+6,0,x+6,1000,'#648282',1.2);
  L(x+14,0,x+14,1000,black,2); L(x+111,0,x+111,1000,'#101722',3);
  for(let j=0;j<110;j++){
   let x0=r(x+14,x+109),y=r(-75,995);
   L(x0,y,x0+r(-1,1),y+r(22,270),pick(['#06112272','#0d172299','#aed1ce3b','#718f8f53']),r(.3,1.5));
  }
  for(let j=0;j<8;j++){
   let x0=r(x+21,x+99),y=r(10,945);
   wash(x0,y,r(6,19),r(40,159),pick(['#ac593791','#131a29d2','#67878370']));
  }
 }
 for(const [y,h] of [[85,99],[431,148],[859,125]]) {
  B(0,y,1600,h+20,'#0a1119a5');
  B(0,y,1600,h,vert(y,h,'#86918b','#212b2f','#33444b','#1b2731','#0d1218'));
  for(const yy of [y+8,y+h-11]) {L(0,yy,1600,yy,'#0a141c',9);L(0,yy+4,1600,yy+4,'#7f918e',1.5)}
  for(let k=0;k<15;k++) {
   const x=k*119+27;
   wash(x,y+h/2+27,15,54,'#b96d3c99');stud(x,y+h/2,y>400?14:11);
  }
  for(let i=0;i<1700;i++){
   let x=r(0,1600),a=r(y+10,y+h*.89);L(x,a,x+r(2,27),a+r(-3,3),pick(['#16232d8a','#88a9aa42']),.7)
  }
 }
 // The outer edges are chipped masonry, not part of the speaking face.
 pair(()=>{
  for(let i=0;i<6;i++) {
   const y=i*196-92;
   let d='M-10 '+y+'h173l6 8 1 173-12 11H-10Z';
   P(d,rock(0,187),black,5);
   etch(d,[0,y,174,y+194],258);
   S('M3 '+(y+6)+'h149l11 8v170','#9eada593',2);
  }
  P('M21 0H120V1000H21Z',rock(21,101),black,5);
  for(let x=34;x<122;x+=25){ L(x,0,x,1000,'#0b1720',7);L(x+7,0,x+7,1000,'#819d99',1) }
  for(let y of [86,735])P('M-5 '+y+'h138l-7 12v54l7 14H-5Z',ledge(y,84),black,3);
  salt(197,441,71,128);salt(155,990,123,214);
 });
}
function surround() {
 // Two interlocked tidal fish guarding the bottom of the toll tablet.
 wash(800,477,711,827,'#060a10f4');
 const body='M800 -25 L1085 -25 1104 31 Q1240 85 1272 256 L1251 440 1181 553 1189 777 1082 902 892 943 800 1017 708 943 518 902 411 777 419 553 349 440 328 256 Q360 85 496 31 L515 -25Z';
 P(body,G(328,0,1272,0,'#2c3638','#648382','#36434b','#677675','#344448','#132229'),black,8);
 etch(body,[328,0,1272,965],4800);
 S('M337 259 Q373 91 504 41 L522 -5 M418 565 L417 777 522 895 713 936','#cae7dd8b',5);
 pair(()=>{
  const tail='M806 911 Q574 866 524 782 Q435 652 444 479 Q325 410 358 227 Q389 81 613 25 L570 85 583 132 492 106 Q458 165 508 202 L558 216 550 413 483 474 Q516 509 543 534 L577 734 677 817 831 844Z';
  P(tail,metal(328,260),black,5);
  S('M805 904 Q582 860 532 779 Q442 647 452 475 Q335 406 366 226 Q397 91 583 43',bronze,3);
  etch(tail,[345,5,832,907],1900);
  // Gill rays and a spiral of scrollwork turned back under each cheek.
  for(let i=0;i<12;i++){
   let y=99+i*11;
   S('M459 278 Q'+(308+i*5)+' '+(y+51)+' '+(478+i*4)+' '+y,'#112229b0',3);
  }
  for(const [color,width] of [[black,45],['#786146',38],['#58776c',28],['#d39b65',16],['#4d4536',8]]){
   S('M819 73 Q657 -33 518 82 Q380 191 384 309 C388 435 518 435 499 346 C491 300 424 300 432 349 Q436 367 453 360',color,width);
   S('M479 414 Q404 507 486 642 C566 766 692 807 800 930',color,width*.51);
  }
  S('M805 59 Q660 -41 512 76 Q378 180 378 310 C382 441 524 446 505 345','#efd19ca6',3);
  for(let i=0;i<8;i++){
   let x=393+i*31, y=95+((607-x)**2)*.002;
   if(i%2===0)stud(x,y,8)
  }
  for(const [x,y,a] of [[455,349,12],[465,557,9],[455,755,11],[518,844,12],[668,904,12],[614,43,10]])stud(x,y,a);
  salt(431,408,52,157);salt(624,891,45,86);
 });
}
function tablet(){
 const slate=corner(462,477,676,326,31);
 P(slate,metal(462,676),black,5);
 S(corner(470,486,660,310,26),'#c4ab80',3.4);
 const face=corner(483,501,634,279,21);
 P(face,G(493,520,1061,740,'#6b624a','#968363','#4f655c','#685138','#473a32'),black,5);
 etch(face,[481,500,1117,786],2180);
 for(const x of [488,1112])for(const y of [507,775])stud(x,y,10);
 for(const y of [537,723]){
  L(511,y,1089,y,'#2b2d26',3);
  L(511,y+2,1089,y+2,'#d7ad75',1);
 }
 // Salt occludes the stipulation; discovery is in the text, not the picture.
 // Marks show where the writing has eaten into the bronze under the crust.
 for(let i=0;i<4;i++) {
  for(let j=0;j<33;j++) {
   let x=531+j*16.5,y=565+i*43;
   if([7,20,25].includes(j))continue;
   L(x,y-10,x-3,y+10,'#b8a483b7',4);
   L(x+2,y-11,x-2,y+8,'#2c342e',2.4);
   L(x,y+r(-9,6),x+8,y+r(-8,8),'#313429',1.8);
   if(r()<.7)L(x,y+3,x+8,y+r(4,9),'#25362d',1.7);
  }
  for(let k=0;k<8;k++)salt(551+k*73,569+i*43,48,i===3?265:67);
 }
 P('M512 701Q564 665 666 683T875 680T1081 688L1051 716 965 712 883 721 790 708 672 716 605 709 528 722Z','#c6d3c7d4');
 for(let x=528;x<1063;x+=12)salt(x,700,25,20);
 for(let i=0;i<73;i++) {
  let x=r(535,1060),y=r(675,708);
  L(x,y,x+r(8,50),y+r(-5,5),pick(['#edf3dbb7','#8da3a3b6','#567071a2']),r(.3,1.8));
 }
 // Seal in relief under the unreadable legal text.
 for(let [rad,col] of [[85,black],[78,metal(724,152)],[67,black],[64,'#735d42'],[60,'#2f4240']])E(800,820,rad,rad,col);
 P('M764 797L786 815 800 779 814 815 836 797 826 839H774Z',metal(764,72),black,3);
 S('M764 797L786 815 800 779 814 815 836 797','#e6c895',2);
 for(let y of [845,855])S('M765 '+y+'q8 -7 17 0t17 0 17 0 17 0',bronze,3);
 salt(636,774,65,136);salt(1042,772,99,249);
}
function mouth(){
 const crest='M489 245Q544 99 681 67L740 43 800 -32 860 43 919 67Q1056 99 1111 245L1029 310 587 310Z';
 P(crest,metal(482,581),black,7);
 etch(crest,[500,0,1100,270],1376);
 pair(()=>{
  for(let i=0;i<7;i++){
   let x=510+i*38,y=155-i*16;
   P('M776 205 Q'+(x+24)+' 202 '+x+' '+y+' Q'+(x+45)+' '+(y+8)+' 776 205',ledge(y,100),black,2);
  }
  S('M800 -22 Q745 47 680 73 Q555 110 502 225','#dfb380',4);
 });
 for(let x of [759,800,841]){
  let y=x===800?31:75;
  P('M'+x+' '+y+'l19 58-19 38-19 -38Z',ledge(y,92),black,2.4);
  L(x,y+6,x,y+81,'#f2ce90',1.2);
 }
 let chin='M483 311 Q550 509 800 505 Q1050 509 1117 311 L989 331 H592Z';
 P(chin,metal(480,627),black,7);
 etch(chin,[481,324,1113,509],986);
 S('M545 401 Q621 489 800 493 Q979 489 1055 401','#deb27a',4);
 const opening='M492 296 Q575 196 732 202 Q800 219 868 202 Q1025 196 1108 296 Q1040 402 800 403 Q560 402 492 296Z';
 P(opening,R(821,330,366,'#0c1820','#05080e','#020408'),black,5);
 clip(opening,()=>{
  // The left one winks. The crystal light sits strictly BEHIND the grille.
  for(let side of [-1,1]){
   const x=800+side*87,y=290;
   wash(x,y,122,89,'#1075aab3');
   wash(x,y,70,44,'#48bce6ad');
   E(x,y,16,side<0?6:20,'#41c7ec',null,0,side<0?.12:0);
   E(x,y-1,10,side<0?2:13,'#c7fcff',null,0,side<0?.12:0);
   E(x-1,y-4,5,side<0?1:6,'#f5fff6');
  }
  for(let y of [251,333,381]){
   B(493,y,621,13,'#07131a');
   L(493,y+1,1111,y+1,'#658382',2.6);
   L(493,y+6,1111,y+6,'#273b3a',5.7);
  }
  for(let m=-5;m<=5;m++){
   let x=800+58*m;
   B(x-12,170,24,280,'#03080e');
   B(x-9,170,18,280,G(x-9,0,x+9,0,'#262f2e','#72684c','#393a2e','#1c2528','#0e141a'));
   L(x-7,211,x-7,392,'#7c9b8a',1.5);
   for(let y of [257,339,386])stud(x,y,5);
   for(let i=0;i<46;i++){
    let t=r(212,388);
    L(x-8,t,x-2,t+3,'#162527bb',.85)
   }
  }
  for(let [x,z] of [[685,1],[740,-1],[858,1],[916,-1]]) {
   wash(x,290,38,64,'#197fb687');
   L(x+z*8,267,x+z*8,318,'#6ce0f9b9',2.9);
  }
 });
 // Lacquered upper and lower lips are cast as heavy, worn metal flanges.
 const upper='M472 287 Q527 197 623 177 Q703 140 758 177 Q805 201 844 177 Q906 143 984 179 Q1080 203 1128 287 Q1102 314 1075 282 Q984 221 875 233 Q800 254 725 233 Q616 221 525 282 Q498 314 472 287Z';
 P(upper,vert(159,132,'#edc68d','#956340','#6e664c','#403e30','#1f2629'),black,5);
 etch(upper,[473,149,1128,288],992);
 S('M490 268 Q548 193 632 185 Q701 150 755 185 Q800 212 845 185 Q899 150 968 185 Q1052 193 1110 268','#f6d79d',4);
 S('M519 262 Q613 194 726 218 Q800 238 874 218 Q987 194 1081 262','#271d18',4);
 S('M521 266 Q615 198 726 222 Q800 242 874 222 Q985 198 1079 266','#c49564',2);
 const lower='M475 282 Q511 273 552 324 Q615 371 759 363 Q800 354 841 363 Q985 371 1048 324 Q1089 273 1125 282 C1123 353 1011 450 930 451 Q800 482 670 451 C589 450 477 353 475 282Z';
 P(lower,vert(319,159,'#6d5641','#ca985f','#9f7852','#50625a','#1a2a27'),black,5);
 etch(lower,[475,295,1124,475],1291);
 S('M490 292 Q503 288 548 337 Q603 384 764 377 Q800 369 836 377 Q997 384 1052 337 Q1097 288 1110 292','#f5ce92',4);
 S('M493 311 Q546 405 691 423 Q800 437 909 423 Q1054 405 1107 311','#4a4537',3.7);
 S('M501 338 Q550 421 694 438 Q800 451 906 438 Q1050 421 1099 338','#dec796a4',2);
 for(let [x,y,a] of [[513,305,11],[1087,305,11],[800,403,12],[614,394,7],[986,394,7]])stud(x,y,a);
 salt(664,359,73,203);salt(989,356,38,104);
 salt(712,464,67,140);salt(928,462,125,381);salt(599,195,59,96);
 for(let [x,y,n] of [[589,403,44],[680,458,58],[697,450,38],[917,475,29],[981,448,47],[1081,376,63]])tear(x,y,n);
}
wall(); surround(); tablet(); mouth();
wash(308,258,706,668,'#71929545');
wash(1078,306,607,571,'#d3874b30');
wash(800,1068,1350,592,'#08101bc4');
B(0,0,1600,1000,R(782,342,879,'#10162000',[.52,'#10162000'],'#030919a8'));
for(let i=0;i<186;i++){
 let x=r(13,1588),y=r(9,986);
 if(x>480&&x<1130)continue;
 L(x,y,x-5,y+r(19,43),'#dbefe737',r(.3,1.4));
}
finish('v_gate_echo_oyvin',.97);
