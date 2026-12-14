/** Inventory plate · Vaelen tide lantern (resting, not activated).
 * node scripts/art/velenLantern.cjs
 */
const {join}=require('node:path');
process.env.PLATE_DIR ||= join(__dirname,'../../public/items');
const {P,S,L,E,B,G,R,group,clip,hatch,wash,r,pick,finish}=require('./ink.cjs')(0xc112ae50,3,480,480);
const ink='#0b131e';
const brass=(...a)=>G(...a,'#25272c','#8f7755','#d8bc86','#8b704b','#443b37','#68736a');
function hard(d,b,paint,n=280){
 const p=P(d,paint,ink,2.1);
 hatch(p,b,n,'#c7d7c950',1.8,11,1.3);
 hatch(p,b,n,'#07152292',-2,16,1.4);
 return p;
}
function rim(d,col,w=1.6){S(d,ink,w+3);S(d,col,w);}
function boss(x,y,s){
 E(x,y,s+1,s+1,ink);E(x,y,s,s,R(x-s*.56,y-s*.57,s*1.65,'#edd3a0','#82715a','#304654'));
}
B(0,0,480,480,G(23,0,445,480,'#172a39','#354951','#50666a','#293b46','#111f2f'));
wash(242,203,212,190,'#aac1b565');
wash(233,427,193,51,'#071621ae');
E(247,410,143,29,R(233,401,144,'#09131dd5','#13253399','#152c3700'));
group(()=>{
 // The pivoting ring and underside clasp are those of the seal-ward plate.
 const loop='M-11 110Q-52 115-47 143Q-39 177-12 185L25 183Q47 165 49 142Q45 116 11 109';
 S(loop,ink,16);
 S(loop,brass(-50,132,48,176),11);
 S('M-14 111Q-48 115-44 144Q-36 174-13 180L25 179Q42 159 45 144','#dfc990',2.2);
 const glass='M-102-95L-3-122L92-109L84 66L19 100L-86 78Z';
 const g=hard(glass,[-102,-125,94,104],G(-101,-98,97,77,'#587686','#86a1a0','#3a6176','#4c7b8d','#244559','#527f90'),550);
 clip(g,()=>{
  P('M-97-98L-9-112L-12 88L-87 75Z',G(-100,-96,-9,75,'#55706f','#a8b8a594','#6e9a9c49','#47677594'),null);
  P('M-3-113L81-105L75 61L20 89L-10 89Z',G(-7,-109,83,59,'#5c8d9f','#335469','#3f6980','#5b8290'),null);
  P('M-87-86L-78-84L-65 59L-72 72Z','#cee0c68f');
  P('M69-91L76-96L68 44L60 57Z','#d4e5cf7a');
  for(let i=0;i<165;i++){
   const x=r(-97,84),y=r(-103,85);L(x,y,x+.35,y+r(1,14),pick(['#b2d0c786','#1e384d85','#a59c7d74']),r(.3,1.55));
  }
  E(14,48,41,17,G(-26,39,52,61,'#34414a','#93805c','#766649','#333c46'),ink,2);
  P('M-9 49Q0 28 23 37L24 53L3 59Z',brass(-10,36,26,55),ink,2);
  wash(12,24,46,49,'#52b9e68c');
  P('M2 42Q-3 28 9 23Q11 19 10 11Q23 19 24 28Q24 38 14 43Z',G(9,11,13,44,'#72c6e8','#8bd7ef','#ccecea','#5899b2'),null);
  E(13,32,3.8,7.2,'#e1f4e3');
 });
 P('M-111 63L-84 74L18 95L85 63L101 61L108 85L85 111L17 135L-94 109L-112 90Z',brass(-112,68,106,125),ink,3.6);
 rim('M-111 64L-84 75L18 95L85 64L101 62M-108 89L-89 105L18 129L84 107L105 84','#cdbc97',2.6);
 rim('M-109-94L-94 79M-58-104L-53 86M-4-120L-9 91M43-117L39 86M94-115L85 67','#c7aa76',4.35);
 for(const [x,y] of [[-93,87],[-62,98],[-21,108],[20,114],[68,96],[90,81]])boss(x,y,3.7);
 const crown='M-116-95L-88-126L-56-134L-38-148L-15-147L-9-164L19-171L38-153L61-151L95-129L110-106L91-97L-2-104L-96-82Z';
 hard(crown,[-117,-171,111,-80],brass(-115,-161,111,-88),660);
 P('M-9-165L17-172L29-149L2-143L-26-146Z',brass(-26,-164,29,-145),ink,1.7);
 rim('M-115-94L-89-126L-57-135L-38-147L-17-147M-96-81L-3-103L90-97L110-106','#d6c199',2.4);
 rim('M-88-125L-4-141L63-151M-57-134L-15-123L-2-104M10-140L32-128L91-127','#9b8c6b',1.7);
 for(const [x,y] of [[-90,-94],[-52,-108],[-5,-114],[35,-119],[81,-110],[18,-157]])boss(x,y,3.15);
 // Cover lever is settled on its rest, not open.
 P('M78-8L99-20L106-13L91 3L79 5Z',brass(78,-16,108,5),ink,2.15);
 boss(83,-2,4.2);
},241,228,-.15,.98);
finish('item-tide-lantern',.59);
