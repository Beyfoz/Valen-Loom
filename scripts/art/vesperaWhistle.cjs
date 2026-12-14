/*
 * Vane's flat copper whistle. Only the worn Cyrillic В is shown.
 * Run from the repository root: node scripts/art/vesperaWhistle.cjs
 */
const {P,S,L,E,B,G,group,clip,hatch,wash,r,pick,finish}=require('./ink.cjs')(0xca979013,2,480,480);
if(!process.env.PLATE_DIR)process.env.PLATE_DIR=require('node:path').resolve(__dirname,'../../public/items');
const ink='#201e26', edge='#4e3332';
const copper=(x,y,u,v)=>G(x,y,u,v,'#542d2c','#a55a3e','#d18b58','#efbc7c','#b06948','#854731','#3b2c31');
B(0,0,480,480,G(0,0,468,457,'#22343c','#344951','#2b4950','#283845','#192b3a'));
wash(252,211,240,229,'#86938486',-.2);
wash(156,372,206,132,'#20313f77',.12);
for(let i=0;i<42;i++)wash(r(18,470),r(19,461),r(14,101),r(4,22),pick(['#71877925','#1d293827','#63898221']),.31);
group(()=>{
 E(-5,34,168,45,'#1c313da0',null,1);
 wash(20,33,185,76,'#182a3f77');
 // Shallow rectangular cavity, soldered folded shell and a pierced rear tab.
 const lower=P('M-159-23L-141-47L97-47L126-39L140-24L164-20L174-7L170 14L149 24L136 23L119 41L91 53L-133 51L-161 31Z',
  copper(-161,-40,164,50),ink,4.1);
 hatch(lower,[-163,-47,175,53],769,'#7f533c53',14,.5,1.9);
 P('M-160 20L-134 35L92 39L120 28L138 11L153 13L171 4L169 14L149 24L136 23L118 41L90 53L-135 51L-162 31Z',
  G(-160,17,173,53,'#754533','#b37450','#ac654b','#763c34','#472c34'),ink,3.55);
 S('M-146 34L-135 43L89 45L115 35L129 22M139 18L150 18L165 9','#d18b5f',2.45);
 const top=P('M-155-25L-138-45H96L122-38L139-22L164-18L173-5L163 9L145 15L133 13L116 30L91 40L-137 38L-160 21Z',
  G(-161,-44,163,40,'#8e4e3a','#c17b51','#edae73','#ba754f','#e3a369','#a55841','#733d34'),ink,3.8);
 hatch(top,[-158,-46,172,40],1253,'#722c2c4b',15,.9,1.5);
 clip(top,()=>{
   for(const [x,y,a,b] of [[-121,-33,34,20],[-83,32,55,18],[19,-27,43,22],[87,29,53,25],[133,-25,27,19]]){
    wash(x,y,a,b,'#486f6866',.08);
    for(let i=0;i<88;i++){
      const u=r(-1,1),v=r(-1,1);
      if(u*u+v*v>1||r()>(1-(u*u+v*v))*.72)continue;
      E(x+a*u,y+b*v,r(.55,2.1),r(.3,1.3),pick(['#3a655d96','#90574394','#5e725c9e']),null,1,r(-.65,.65));
    }
   }
 });
 S('M-150-26L-135-40L93-40L119-34L136-18L163-13M-137 33L89 35L116 24L132 9L146 11L161 5','#ffd395',2.55);
 // A dark transverse labium and a broad, sloped copper cutting edge.
 const wind=P('M-78-30L-30-28L-35 22L-80 22L-91 8L-91-16Z',
    G(-92,-20,-34,24,'#25272c','#231f26','#483335','#191e29'),edge,3.25);
 P('M-32-29L3-21L-9 13L-35 23L-38 12Z',
   G(-38,-26,0,19,'#9b5b40','#efbe84','#bd8054','#874c3b'),ink,2.5);
 S('M-89-17L-87 11L-79 20L-35 20M-33-24L-35 14L-34 19','#f2ca8b',1.8);
 S('M-85-26L-39-25','#593d34',2.1);
 // The actual mouthpiece opening is a narrow black slit, seen end-on.
 P('M-158-21L-146-22L-148 20L-160 19Z','#24313b',ink,2.35);
 S('M-157-16L-157 16M-149-23L-147 19','#dd9c65',1.9);
 // A small eye through the far end, unthreaded. No invented magic sigil.
 E(155,-3,9.3,7.8,'#243b43','#774d43',2.2,-.08);
 S('M148 0Q153 6 160 2','#f0b77e',1.35);
 // The worn Cyrillic В is incised, not painted.
 const letter='M45-21L44 25M45-20Q69-26 72-13Q74-1 48 2Q75-3 78 11Q78 25 45 24';
 S(letter,'#713e37',3.3);
 S('M43-18L42 20M48-18Q66-23 69-14M50 4Q68 1 74 9M72 20Q61 24 48 24','#f1b683',1.25);
 for(const [x,y,l] of [[42,-8,7],[66,0,4],[76,12,5],[49,22,6],[-51,-36,12],[23,-34,14],[91,14,9],[106,20,7],[-119,11,15]]){
   L(x,y,x+l,y-.85,pick(['#e4aa75','#a4694f','#b88560']),1.25);
 }
 boltAt(-119,-27);boltAt(116,-25);
 function boltAt(x,y){E(x,y,3.8,3.15,copper(x-3,y-3,x+3,y+3),edge,.9);E(x-.7,y-.9,.95,.6,'#ffd191');}
},242,235,-.53,1.01);
finish('item-vane-whistle',.68);
