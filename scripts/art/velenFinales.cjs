/** Two Velen endings, two distinct compositions.
 * node scripts/art/velenFinales.cjs [dam|seal] (default both).
 * Local ink source only. No copied scene plates, phototexture or generated art.
 */
const selection=process.argv[2];
if(selection&&!['dam','seal'].includes(selection))throw Error('Use dam or seal');
for(const kind of selection?[selection]:['dam','seal']) draw(kind);
function draw(kind){
const {P,S,L,E,B,G,R,group,clip,hatch,wash,r,pick,finish}=require('./ink.cjs')(kind==='dam'?0xfa1471d0:0xfa1471ce);
const ink='#090f1a',stone='#455a61';
const brass=(x,y,X,Y)=>G(x,y,X,Y,'#2c2526','#72684f','#d3a66d','#ab8c61','#4c4843','#303239','#9d8866');
const steel=(x,y,X,Y)=>G(x,y,X,Y,'#101d2a','#648089','#8f9e96','#354f61','#1a2636','#536672');
function paint(d,a,fill,n=640){
 const p=P(d,fill,ink,2.4);
 hatch(p,a,n,'#c7d7c954',3,20,1.3);
 hatch(p,a,n,'#07142490',-2,28,1.8);
 return p;
}
function edge(d,col='#aab9b1',w=1.8){S(d,ink,w+4);S(d,col,w);}
function boss(x,y,s){
 E(x,y,s+1,s+1,'#111923');E(x,y,s,s,R(x-s*.56,y-s*.57,s*1.65,'#edd3a0','#82715a','#304654'));
}
function grain(x,y,w,h,n){
 for(let i=0;i<n;i++){const a=r(x,x+w),b=r(y,y+h);L(a,b,a+r(.5,8),b+r(-2,1.4),pick(['#cbd7d058','#152b3c6f','#ecbb7671']),r(.3,1.33));}
}
function spoke(d,a){paint(d,a,brass(...a),340);}
function hoop(x,y,rx,ry,angle,tick=true){
 group(()=>{
  E(0,0,rx,ry,null,ink,41);
  E(0,0,rx,ry,null,brass(-rx,-ry,rx,ry),33);
  E(0,0,rx-12,ry-8,null,'#dfba80ba',2.2);E(0,0,rx+12,ry+8,null,'#876c56',2);
  if(tick)for(let i=0;i<144;i++){
   const a=6.283*i/144,c=Math.cos(a),s=Math.sin(a),l=i%6===0?13:6;
   L(c*(rx-10),s*(ry-8),c*(rx-l-10),s*(ry-l-8),pick(['#dbc18c','#4f4940','#332b31']),i%6===0?2.2:1.2);
  }
  for(let i=0;i<16;i++){
   const a=i/16*6.283;
   group(()=>{P('M-16-13L-7-22L8-21L17-12L15 12L4 18L-12 15Z',brass(-12,-19,17,17),ink,2);boss(0,-2,4.4);},rx*Math.cos(a),ry*Math.sin(a),a);
  }
 },x,y,angle);
}
function diagonalHall(){
 B(0,0,1600,1000,G(43,13,1363,899,'#080e1a','#152a3a','#354e53','#243942','#0e101c'));
 wash(922,382,747,518,'#819d99ab');
 for(let i=0;i<6;i++)group(()=>{
  const d='M-576 962V423Q-578 246 0-90Q574 203 575 426V966H505V433Q503 263 0-28Q-511 262-500 434V966Z';
  paint(d,[-583,-94,580,967],G(-583,-86,578,967,'#51676a','#334b52','#24384a','#1a2734','#0a1626'),740);
  edge('M-500 940V433Q-511 262 0-28Q503 263 505 433V941','#75918d',1.8);
 },1083+27*i,7+i*83,-.205,1.07*Math.pow(.84,i));
 for(let k=0;k<8;k++){const y=579+k*33;edge('M-15 '+(y+161)+'L401 '+(y+46)+'L1098 '+(y-162)+'L1609 '+(y-33),'#6b7c77',1.5);}
 for(let i=0;i<258;i++){const x=r(22,1584),y=r(18,900);L(x,y,x-.6,y+r(7,74),pick(['#698f9474','#28415293','#c5ceb849']),r(.3,1.9));}
}
if(kind==='dam'){
 diagonalHall();
 // A close, canted view at the instant of impact: the city is not yet a flood tableau.
 hoop(921,470,428,353,-.186);
 hoop(914,454,537,154,.407);
 hoop(907,455,522,198,-.538,false);
 hoop(900,454,304,237,-.181);
 // Back of the mechanism, spoke roots, pin and weight of the rings.
 for(const a of [-2.7,-1.77,-.80,.36,1.22,2.64])group(()=>{
  spoke('M-17-52L-8-183L-23-217L-11-227L17-224L26-216L10-185L15-53Z',[-23,-229,27,-51]);
  edge('M-12-53L-6-188L-20-215L-10-226','#d8b27d',1.75);
 },899,454,a,1.13,.97);
 E(897,454,99,102,brass(812,362,980,550),ink,4,-.23);
 E(896,456,72,76,steel(831,388,944,512),'#a5845f',4,-.23);
 E(894,460,56,60,brass(837,403,948,503),ink,3,-.23);
 for(let i=0;i<8;i++){const a=i/8*6.283;boss(894+82*Math.cos(a),453+83*Math.sin(a),5);}
 // The near spoke has visibly buckled into a shallow, asymmetric knee.
 spoke('M850 501L831 513L790 542L759 592L753 580L773 524L824 482L847 483Z',[751,482,850,596]);
 edge('M753 579L772 524L824 483L846 484','#f1c894',2.4);
 P('M786 525L773 531L768 544L779 543L790 532Z','#d4bf96','#574841',1.2);
 wash(807,541,173,127,'#dc956465');
 // Knight's clenched right gauntlet enters from the left, its cuff made of dark
 // nested scales like the character reference. It is not a new special weapon.
 paint('M-23 396L214 387L400 431L579 466L622 556L585 651L406 665L231 770L-24 852Z',[-23,381,631,853],
  G(-10,498,619,610,'#161a29','#625042','#563a35','#392932','#0e1b2b'),1722);
 paint('M192 429L282 395L424 417L603 454L645 522L610 617L461 654L325 697L235 672Z',[192,399,646,701],steel(194,403,641,695),1182);
 for(let i=0;i<4;i++){const x=277+i*65;edge('M'+x+' '+(411+i*13)+'Q'+(x+64)+' '+(515+i*10)+' '+(x+35)+' '+(682-i*17),'#b19b7a',2.45);boss(x+39,534+i*6,5);}
 paint('M561 470L638 454L682 475L707 471L749 478L781 504L787 525L762 562L732 564L712 592L663 606L619 602L578 567Z',[552,452,792,606],steel(561,464,780,597),918);
 edge('M596 487L647 473L682 482L699 509L680 530L634 530L598 514M683 482L711 476L744 487L757 508L736 529L698 524M743 492L774 503L785 522L766 545L738 542M633 534L621 563L643 591L680 589L708 579L717 549L699 533','#9aafa8',2.7);
 edge('M710 549L729 544L750 554L741 567M619 531L606 545L612 577M678 542L676 573','#6c8c92',1.8);
 for(const [x,y] of [[637,499],[707,499],[754,519],[651,574],[683,563],[606,484]])boss(x,y,4.1);
 // A sliver of newly exposed brass makes the buckle visible at crop scale.
 S('M788 550L800 537L821 514L838 510','#e5b988',4.3);
 S('M792 550L808 533L821 520L833 516','#fff0ba',1.6);
 S('M803 537L807 543L816 537M813 527L816 531L824 525','#735340',2.45);
 for(let i=0;i<102;i++){const x=r(739,927),y=r(437,593),l=r(1,10);
  if((x-802)**2/9800+(y-531)**2/7700>1)continue;
  L(x,y,x+l,y-r(1,5),pick(['#ccbaa375','#c89c6daa','#c3d6c784','#192633c3']),r(.3,1.55));
 }
 wash(1381,972,688,214,'#030815d5');
 finish('v_ending_dam_break',.66);
}
if(kind==='seal'){
 B(0,0,1600,1000,G(0,0,1120,955,'#0c1826','#273d4c','#4d676c','#162b3b','#081523'));
 wash(770,379,612,493,'#769d9f9e');
 for(let i=0;i<9;i++){
  const x=160+i*162,y=24+Math.abs(i-4)*16;
  group(()=>{
   const d='M-81 780V173Q-82 89 0-5Q77 90 81 171V780Z';
   paint(d,[-83,-6,82,783],G(-80,65,81,640,'#183044','#233e4b','#233e4f','#0d202f'),780);
   edge('M-87 746V172Q-84 78 0-13Q83 79 87 172V741','#829e9d',2.4);
   edge('M-71 746V180Q-71 111 0 15Q65 101 70 179V743','#5c7882',1.8);
   for(let j=0;j<83;j++){const a=r(-61,65),b=r(91,713);L(a,b,a-.3,b+r(8,157),pick(['#9ecec654','#40667488','#13293a76']),r(.45,1.9));}
  },x,y,0,.98);
 }
 for(let k=0;k<8;k++){const y=580+k*39;edge('M-10 '+(y+52)+'L305 '+y+'H1306L1610 '+(y+52),'#688587',1.7);}
 // Low, patient near-profile composition; the complete arch of the machine
 // is omitted. The part that matters is the rim, under Sera's fingertip.
 hoop(801,623,728,362,-.06,false);
 hoop(801,647,723,307,-.06,false);
 wash(838,559,477,202,'#6ea0a967');
 const d='M211 797Q383 633 595 589Q854 550 1086 595Q1251 621 1405 704L1453 788Q1081 660 803 664Q463 689 224 873Z';
 paint(d,[211,552,1454,876],G(210,675,1466,692,'#2c424a','#647b7e','#a6b0a1','#607b83','#466170','#1c3244'),2005);
 edge('M211 797Q383 633 595 589Q854 550 1086 595Q1251 621 1405 704','#c1ccbc',2.4);
 edge('M224 856Q471 682 802 653Q1103 660 1453 774','#778a86',3.3);
 clip(d,()=>{
  for(let i=0;i<1192;i++){
   const x=r(210,1447),y=r(554,875);
   if(i%2===0)E(x,y,r(.45,3.8),r(.3,1.7),pick(['#d0dbc4b8','#aac1bd82','#334e5ca1']));
   else L(x,y,x+r(-2,1.7),y+r(2,27),pick(['#c8d9cb8c','#91aeb39c','#385263a4']),r(.3,1.58));
  }
 });
 for(let i=0;i<29;i++){
  const x=408+i*26,y=598+((x-823)/373)**2*64+r(-1,5);
  S('M'+x+' '+y+'l'+r(-2,5)+' '+r(5,12)+'m3-4l'+r(2,7)+' '+r(-1,4),'#606b638c',1.4);
 }
 // Precisely one stitching line, lit as far as the finger. No finished seal.
 const seam='M678 624L702 619L715 621L733 612L746 615L760 609L781 612L805 602L821 605L835 598L853 601L871 593L885 597L900 591L909 590';
 S(seam,'#2c526b',14);S(seam,'#5797c4a4',10);S(seam,'#88c4e6',4.2);S(seam,'#c9e8e5',1.6);
 wash(801,605,168,39,'#70bcdd7e',-.087);
 // Sera on the left. Profile, dark silver braid and hand are lit by the lantern.
 const cloak='M17 831L85 630L206 422L292 391L352 410L423 453L487 557L544 659L533 842L484 974L15 1024Z';
 paint(cloak,[13,394,547,1024],G(20,574,501,826,'#242f4c','#414d67','#223857','#162945','#101d32','#0e192c'),1680);
 for(const d of ['M85 795Q186 595 304 470M169 911Q249 694 355 542M234 981Q312 777 418 663M347 973Q392 865 445 821'])edge(d,'#63798b',2.25);
 P('M285 437L298 374L358 347L400 397L388 448L347 469Z',G(290,364,402,451,'#d4b8a0','#b48d76','#6d5351'),ink,2.1);
 P('M292 379L281 334Q290 275 348 260Q395 258 427 292L422 326L444 349L433 359L427 360L425 390L399 414L366 415L333 407Z',G(280,282,443,399,'#8f988f','#c9bea3','#e6bd96','#987c72'),ink,2.6);
 P('M286 389Q267 367 267 333Q266 283 331 256Q384 247 416 270L430 294L417 315L393 301L367 285L341 314L318 349L320 386L300 404Z',G(269,289,423,294,'#26384d','#788b92','#d1d2c3','#536576','#25334a'),ink,2.65);
 for(let i=0;i<36;i++){const x=r(278,387),y=r(273,317);S('M'+x+' '+y+'q15 -28 30 -25',pick(['#b9d1ce84','#40586f93','#17293c98']),r(.43,1.5));}
 P('M313 359Q305 340 291 346L293 362L303 379L313 375Z','#b38b76',ink,2);
 S('M297 353L304 354L307 364M392 325Q407 320 416 327M396 333L417 339M432 347L441 349L434 355M419 377L426 376','#73514d',1.9);
 E(410,335,2.35,2.1,'#243944');
 E(302,373,4,7,null,'#d0c3aa',1.5);
 S('M300 393Q286 410 288 431Q288 454 269 480L250 514',ink,24);
 for(let j=0;j<20;j++){const y=392+6*j,x=298-(j/19)**2*49;S('M'+(x-8)+' '+y+'q7 -2 14 6',pick(['#aebdbd','#6d8698','#44586d']),2.7);}
 const arm='M411 494L473 498L549 561L614 575L724 556L773 585L759 618L627 639L527 627L466 601L420 564Z';
 paint(arm,[411,492,778,640],G(421,505,767,625,'#465572','#374767','#25385a','#1a2a43','#1f3252'),621);
 edge('M425 510L471 516L541 576L610 590L725 566M480 597L549 615L627 619L746 601','#697d8b',1.6);
 edge('M715 558L733 580L725 617M723 559L741 580L733 616','#b69d6f',2.4);
 P('M733 568L765 549L798 551L832 563L864 566L908 581L910 590L899 596L877 586L857 587L846 592L830 588L821 602L811 605L800 597L789 604L779 597L747 601Z',
 G(733,557,906,601,'#a58c77','#d7bb9c','#e4c39f','#939a94'),ink,2.7);
 S('M756 568L779 559L798 557L831 567L861 574L894 583M830 578L847 586M802 583L821 596M785 583L795 597','#9b786d',1.65);
 S('M864 571L891 581L902 586','#e4e6c6',1.4);
 // Kaylen is close enough to hold the flame steady; his sleeve and gauntlet,
 // not a second pointing finger, intrude over the near salt.
 paint('M1605 742L1468 676L1399 685L1241 652L1150 703L1126 778L1196 838L1343 875L1484 968L1606 1016Z',[1126,649,1611,1015],
  G(1140,669,1612,1004,'#615347','#54413b','#2d2e37','#233247','#111b2e'),1292);
 paint('M1503 675L1374 636L1257 636L1142 662L1113 725L1171 790L1275 821L1451 858Z',[1110,630,1504,863],steel(1115,647,1506,861),1030);
 for(let j=0;j<4;j++){const x=1207+j*67;edge('M'+x+' '+(641-j*1.1)+'Q'+(x+26)+' '+(704+j*13)+' '+(x-8)+' '+(798+j*11),'#a2967c',2.5);}
 paint('M1149 668L1114 641L1071 637L1058 610L1032 576L1014 574L1002 589L1014 613L990 594L978 590L964 600L968 621L954 627L959 646L983 664L1016 683L1041 712L1081 724L1133 723Z',[953,571,1151,727],steel(952,574,1151,719),722);
 edge('M985 620L1040 662L1071 667M974 637L1016 670L1031 680M1008 598L1027 622L1058 641M1090 649L1076 680L1069 708','#9eb2ad',2.2);
 for(const [x,y] of [[1058,660],[1103,683],[1072,705]])boss(x,y,3.8);
 // Tidal lantern: blue flame, aged warm fittings. The handle is load-bearing.
 group(()=>{
  wash(0,-25,155,134,'#74c5e0bb');
  const g='M-64-78L63-78L54 56L38 71H-40L-58 55Z';
  P(g,G(-64,-56,60,44,'#4d6d7f','#a2d4d7','#72c0d8','#4b879b','#36576c'),ink,3.4);
  P('M-25 43Q-37 25-16-9Q-16 9-5 8Q1-1 0-37Q32-4 23 14Q37 11 31 33Q26 51-25 43Z',G(-8,-36,0,49,'#59b8ec','#8edaf0','#e4f6e2','#84b8c2'),null);
  P('M-70-75L-44-99L-22-99L-15-111L14-112L23-99L41-101L69-75Z',brass(-68,-100,62,-76),ink,3.1);
  P('M-65 50L-42 61L40 61L60 49L65 67L51 84L-48 84L-65 68Z',brass(-61,54,60,79),ink,3.4);
  for(const x of [-58,-29,26,57])edge('M'+x+'-73L'+(x*.86)+' 60','#bc9e70',2);
  edge('M-13 81Q-50 86-44 114L-30 137L22 137L40 115Q46 87 13 83','#bd9a65',4.4);
  for(const [x,y] of [[-46,-65],[-25,70],[25,70],[46,-65]])boss(x,y,3.5);
 },1017,503,-.31,.91);
 wash(937,568,147,61,'#7bd4e750',.13);
 wash(773,992,962,213,'#030916ce');
 finish('v_ending_seal_ward',.65);
}
}
