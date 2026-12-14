/**
 * The two halves of the calculation. Original pen-and-wash inventory plates.
 * Drawn in a 480-unit square; high-resolution ink is reduced before the final
 * paper grain. No external fonts, downloaded references or runtime generator.
 * Reproduce from the repository root: node scripts/art/vesperaItems.cjs
 */
const fs = require('node:fs/promises');
const sharp = require('sharp');

const outlines = `stroke="#180f15" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"`;
const brass = ['301c23','724529','deb066','ffecaf','bd7941','80422b','4a2822','2c1921','854b2c'];
const steel = ['12232f','5e888c','d0d7c3','f8ecd0','899e9a','517070','2b3d4a','172634','52787a'];
const leather = ['512421','a94829','d07b48','b25a33','8b3826','602521','411b1f','291622','3c1f1f'];
const paper = ['936237','eed195','fff1c8','fbdda0','c78d57','874327'];
const grad = (id, stops, coords='x1="0" x2="0" y1="0" y2="1"') =>
  '<linearGradient id="'+id+'" '+coords+'>'+stops.map((h,i) =>
    '<stop offset="'+i/(stops.length-1)+'" stop-color="#'+h+'"/>').join('')+'</linearGradient>';
const fill = id => 'url(#'+id+')';
const path = (d, color, width=1.6, opacity=1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
const body = (l,r,y,h,curvature,color,weight=2.8) => `<path
  d="M${l} ${y-h} L${r} ${y-h} C${r+curvature} ${y-h},${r+curvature} ${y+h},${r} ${y+h}
  L${l} ${y+h} C${l+curvature} ${y+h},${l+curvature} ${y-h},${l} ${y-h}Z"
  stroke="#21141a" stroke-width="${weight}" fill="${color}"/>`;
const ring = (x,y,h,r,mat='brass',w=6) => body(x,x+w,y,h,r,fill(mat),1.9);
const head = (x,y,rx,ry,c,edge='#20151b',weight=2.6) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge}" stroke-width="${weight}"/>`;
const rivet=(x,y,r=5)=>head(x,y,r,r,fill('brass'),'#27151b',1.8)+head(x-1,y-1,r*.48,r*.36,'#ffdea2','none');
const lines=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

function ground(inside, warm) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440" viewBox="0 0 480 480">
  <defs>${grad('leather',leather)}${grad('brass',brass)}${grad('steel',steel)}${grad('paper',paper)}
    ${grad('parchment',['9b6b46','f5ddaf','f9e9c2','dcb37c','976139'],'x1="0" x2=".95" y1="0" y2=".4"')}
    ${grad('boss',['e0b576','f8d98c','b1713c','69402c','ad7652'],'x1="0" x2=".75" y1="0" y2="1"')}
    <radialGradient id="desk" cx=".35" cy=".35" r=".65">
      <stop stop-color="${warm?'#815037':'#4c635b'}"/><stop offset=".55" stop-color="${warm?'#41242a':'#25313c'}"/><stop offset="1" stop-color="#10121b"/>
    </radialGradient>
    <filter id="shade" x="-.4" y="-.45" width="1.8" height="2"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect width="480" height="480" fill="url(#desk)"/>
  ${inside}
  </svg>`;
}

// Battered oxblood presentation case. The namesake crest depicts a furnace
// arch and a plumb line, not the contents of the unopened family papers.
function family() {
  const grip = 'M97 188 C61 116 107 81 173 87 L268 87 C317 88 340 117 343 189';
  return ground(`
  <g transform="rotate(-41 240 240)">
    <g opacity=".72" filter="url(#shade)" transform="translate(-10 25)">
      ${head(233,247,237,80,'#000','none')}
      ${path(grip,'#000',39)}
    </g>
    ${path(grip,'#18111a',31)}${path(grip,'#813723',25)}${path(grip,'#b85530',17)}
    <path d="${grip}" fill="none" stroke="#f8c98a" stroke-width="1.8" stroke-dasharray="5 6" transform="translate(0 -5)"/>
    ${path('M93 132 Q103 80 192 82 M211 82 L275 82 M306 92 Q333 108 339 145','#ea965e',3)}
    ${path('M103 182 Q75 102 171 99 L273 99 Q327 103 330 177','#3b1e20',3)}
    <g ${outlines}>
      <path d="M121 81 Q188 69 291 79 L285 108 Q183 103 125 110 Z" fill="url(#leather)"/>
      ${path('M128 85 Q180 77 284 83','#ebb072',3)}
      ${lines(20,i=>path('M'+(130+7.7*i)+' 100l3 -4','#3b1b20',1,.67))}
      <path d="M120 79l12 -1 4 33-12 1z M278 78l13 0-5 33-13 -2z" fill="url(#brass)"/>
    </g>
    ${head(93,169,17,21,'none','#27161c',13)}${head(93,169,17,21,'none','#ce8a4c',7)}
    ${head(344,170,17,22,'none','#27161c',13)}${head(344,170,17,22,'none','#c88953',7)}
    ${head(35,244,20,61,fill('brass'))}
    ${body(35,436,244,61,23,fill('leather'))}
    ${path('M50 190L181 189 M188 190L364 189 M45 293L380 294 M53 285L355 286','#32171e',2)}
    <path d="M58 195L366 195 M67 289L361 289" fill="none" stroke="#efb57e" stroke-width="1.6" stroke-dasharray="6 5"/>
    ${path('M112 206l54 -2m-43 4l29 0 M218 217l100 -3 M115 229l19 -3 M191 201l31 2 M327 224l7 -1','#f4bd86',2,.6)}
    ${path('M128 235l18 -6m-12 4l6 0 M214 260l30 -2 M295 238l13 -3 M189 209l15 -3 M163 255l-3 19 M132 243l-7 11','#3b181f',1.9,.8)}
    ${lines(22,i=>path('M'+(140+7*i)+' 280l'+(6+i%4)+' -'+(5+i%5),'#d0784b',1,.42))}
    ${body(40,74,244,64,23,fill('brass'))}
    ${ring(36,244,65,23)}${ring(67,244,65,23)}${ring(78,244,62,23,'brass',3)}
    ${body(93,128,244,66,23,fill('leather'))}
    ${ring(92,244,67,23)}${ring(124,244,67,23)}
    ${rivet(125,215,5)}${rivet(126,256,5)}
    ${body(316,355,244,66,23,fill('leather'))}
    ${ring(315,244,67,23)}${ring(349,244,67,23)}
    ${rivet(347,218,5)}${rivet(350,254,5)}
    ${body(363,434,244,66,25,fill('leather'))}
    ${ring(364,244,68,25,'brass',10)}${ring(381,244,66,25,'brass',3)}
    ${ring(419,244,67,25,'brass',11)}
    ${head(433,244,24,68,fill('brass'))}
    ${head(435,244,18,60,fill('boss'))}
    ${head(436,244,13,51,'#582521','#4a231e',3)}
    ${path('M437 189 Q450 207 448 250','#ffdead',2,.85)}
    <g ${outlines}>
      <path d="M172 219 L191 208 Q227 215 243 200 Q259 215 294 207 L310 220 L298 244 Q290 272 244 287 Q204 277 187 248 Z" fill="#472122"/>
      <path d="M186 221 Q223 222 243 206 Q264 222 300 216 L293 244 Q286 267 244 282 Q203 270 194 245 Z" fill="url(#boss)"/>
      <path d="M202 228 Q229 225 243 215 Q264 228 284 225 L280 246 Q268 263 244 272 Q216 261 209 246 Z" fill="#26353b"/>
      <path d="M220 246 V235 Q244 212 267 235 V246 M218 248H227 M261 248H269 M244 228V252" stroke="#f0bd73" fill="none" stroke-width="4"/>
      <path d="M237 253L244 245 252 253 244 263Z" fill="#ffda8b" stroke-width="1"/>
    </g>
    ${rivet(196,225,4)}${rivet(293,223,4)}
    ${path('M202 218Q226 217 239 210 M208 257L214 262 M279 239L294 232 M229 265L242 273 M195 234L199 249','#ffe8b3',1.7,.88)}
    ${path('M377 207l38 -1 M330 204l21 -1 M112 205l19 -1 M53 205l29 -1 M389 222l14 1','#fff1ab',3,.76)}
  </g>`,true);
}

// A narrow tin carrier, the rolled insert emerging from its mouth. Two ink
// colours and two empty signing rules belong to the same working drawing.
function calculations() {
  return ground(`
  <g transform="rotate(-11 240 270)">
    <path d="M75 167 L380 157 390 433 62 429Z" fill="#060815" opacity=".8" filter="url(#shade)" transform="translate(-8 17)"/>
    <g ${outlines}>
      <path d="M69 158 L365 150 377 407 47 416 61 401 57 247Z" fill="#ad7445"/>
      <path d="M79 158 L373 153 392 418 301 411 278 413 67 411 74 395 68 344 73 261Z" fill="url(#parchment)"/>
      <path d="M83 183L358 185 373 395 87 391Z" stroke="#79442c" stroke-width="1.7" fill="none"/>
      <path d="M293 211L306 393M86 350L365 354 M104 359L224 362 M102 380L221 382" stroke="#55463d" stroke-width="1.4" fill="none"/>
      <path d="M348 412L383 374 L391 417Z" fill="#925532"/>
      <path d="M348 412Q355 394 345 375Q371 383 387 374 Z" fill="#f3d9a1" stroke-width="1.5"/>
      <path d="M227 247L237 398" fill="none" stroke="#fef4d4" stroke-width="2.8"/>
      <path d="M226 243L234 410" fill="none" stroke="#956643" stroke-width="1.1"/>
    </g>
    <g transform="translate(193 241) rotate(2)">
      ${path('M-87 0H90 M0 -20V102 M-76 0A76 76 0 0 0 76 0M-67 0A67 67 0 0 0 67 0 M-55 0A55 55 0 0 0 55 0 M-65 76H65','#304454',2)}
      ${path('M-73 0L-87 -11H-74 M73 0L87 -11H74 M-88 -10V80 M82 -11V82 M-70 40L-79 45 M70 40L80 46 M-37 70L-41 78 M37 70L41 78','#253b49',1.8)}
      ${lines(23, i=>`<path d="M0 68V${i%4?72:76}" transform="rotate(${(i-11)*7.5})" stroke="#425063" stroke-width="1.3"/>`)}
      ${path('M-67 57L-45 40 M-75 51L-64 45 M-45 83L-55 83M32 57L76 85 M59 71L86 67 M-1 0L32 54','#a53b23',2.2)}
      ${path('M3 0L-36 54 M-2 0L-42 52 M-47 51L-28 63','#2d4352',2.4)}
      ${head(-38,57,9,9,'#496569','#2d3542',2)}
      ${head(33,55,9,9,'none','#a5381c',2)}
      <path d="M-50 67 Q-12 97 38 68 L34 77 46 65 29 66 38 68" fill="none" stroke="#a53b23" stroke-width="2.2"/>
    </g>
    ${path('M311 279v36l14 7 11 0 13 -9v-38 M309 279l20 8 21 -10 M311 307l18 9 20 -11 M329 287v33 M312 333h33 M314 329v9 M345 329v9','#304858',1.5)}
    ${path('M239 364l40 1 M242 373l28 1 M243 382l34 1 M279 361l-3 15 M285 372l9 -3 -5 15','#78452f',1.7)}
    ${path('M103 358l2 3 -3 3 M101 377l4 4 -4 3 M332 339l26 5 -34 4 M93 282l7 -4 4 2 M259 283l13 -2 5 -4','#b43c28',1.8)}
  </g>
  <g transform="translate(-1 15) rotate(29 235 207)">
    <g filter="url(#shade)" opacity=".6" transform="translate(3 23)">
      <path d="M13 105L432 111Q455 145 432 187L19 206Q-6 153 13 105" fill="#130f16"/>
    </g>
    ${head(28,154,16,49,fill('steel'))}
    ${body(28,300,154,49,24,fill('steel'))}
    ${path('M53 118H264 M68 123H206 M240 123H284 M40 129H156','#ffe3aa',2.3,.77)}
    ${path('M62 197H258 M124 187H252 M185 183H220 M71 178H115 M228 177H276','#0a1c2a',1.8,.85)}
    ${lines(15,i=>path('M'+(75+4*i)+' 184l7 -5','#aaa694',1,.47))}
    ${ring(33,154,51,24,'steel',5)}${ring(46,154,51,24,'brass',7)}
    ${ring(62,154,50,24,'steel',3)}${ring(261,154,50,24,'brass',5)}${ring(274,154,51,24,'steel',7)}
    ${head(300,154,19,51,fill('steel'))}
    ${head(302,154,15,45,'#13222c','#cfbd99',1.9)}
    ${body(294,417,154,34,1,fill('paper'))}
    ${head(421,154,14,34,'#c8945d','#462733',2.3)}
    ${head(423,154,10,26,'#7c4131','#ffedb9',2.8)}
    ${head(424,154,6,18,'#3b2926','#ecbc79',2)}
    ${path('M304 128l106 1M306 136l39 1 M378 172l36 -3','#79432d',1.4)}
    ${path('M334 125q15 18 2 54 M342 125q14 18 1 54','#aa4329',2.2)}
    <g ${outlines}>
      <path d="M117 103Q130 100 149 96 L174 101Q172 144 205 198L183 208L154 212Q116 158 117 103" fill="#294469"/>
      <path d="M143 116Q120 97 109 88L72 88 87 73 78 63 108 60Q139 78 157 109L204 84 225 65 224 87 242 95 189 111 164 129Z" fill="#365677"/>
      <path d="M147 105L166 96 186 121 150 136 132 118Z" fill="#577389"/>
      ${path('M82 84L106 78 126 95 M136 116L149 112 155 127 M203 99L221 94 M163 129Q164 153 192 188M127 134Q140 178 165 195','#8aa0a8',2.8,.91)}
      ${path('M108 76L132 92 M104 82L119 94 M184 112L190 98 M192 108L199 97 M143 138Q153 175 175 197 M150 137Q160 178 179 196','#162b43',2.1)}
      ${path('M86 64L97 59 M88 73L79 74 M214 74L221 62 M226 85L234 83 M222 96L240 100','#91a3b0',1.2)}
    </g>
    ${path('M71 141l13 -5 -4 8 M212 157l21 -10 M249 119l-5 12 M242 120l-4 8 M279 120l7 3','#f8e4ba',2)}
  </g>
  <g transform="translate(390 354) rotate(26)">
    ${head(0,39,47,17,'#100f19','#110f16',1)}
    <path d="M-41 -20L-41 24C-41 47 41 47 41 24V-20Z" fill="url(#steel)" stroke="#141925" stroke-width="3"/>
    ${path('M-40 13C-40 34 40 34 40 13','#e0a55d',5)}
    ${head(0,-20,42,19,fill('brass'))}${head(0,-19,36,13,'#172732','#fce0a7',1.8)}
    ${path('M-28 -14C-24 -23 15 -28 28 -14','#506668',3)}
  </g>`,false);
}

async function print(id, source) {
  const size = 480;
  const pixels = await sharp(Buffer.from(source)).resize(size, size).removeAlpha().raw().toBuffer();
  let seed = 0x7d36c31;
  const rand = () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  for (let i=0; i<pixels.length; i+=3) {
    const grain = (rand()+rand()-1)*(7+Math.min(18,pixels[i]*.12));
    for (let channel=0; channel<3; channel++) {
      const n = i+channel;
      pixels[n] = Math.max(0, Math.min(255, Math.round(pixels[n]+grain)));
    }
  }
  await sharp(pixels,{raw:{width:size,height:size,channels:3}})
    .webp({quality:94,smartSubsample:true}).toFile('public/items/'+id+'.webp');
}

(async () => {
  await fs.mkdir('public/items', {recursive:true});
  await print('item-father-tube',family());
  await print('item-zero-tube',calculations());
})().catch(err => { console.error(err); process.exitCode = 1; });
