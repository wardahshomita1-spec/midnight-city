// Semua pixel art digambar di sini
export const W = 480, H = 300
const r = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x|0, y|0, w, h) }
const box = (g, c, x, y, w, h, o = '#161b38') => { r(g, o, x-1, y-1, w+2, h+2); r(g, c, x, y, w, h) }
const text = (g, t, x, y, c, s = 9) => { g.font = `600 ${s}px "Pixelify Sans",monospace`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, x, y) }
let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n

export const PLACES = [
  { id: 'ramen', name: 'Ramen Shop', sign: 'ラーメン RAMEN', x: 14, w: 100, wall: '#5a4468', roof: '#9a5670', trim: '#f2b6b0' },
  { id: 'drink', name: 'Drink Corner', sign: 'DRINK CORNER', x: 132, w: 92, wall: '#3f6284', roof: '#5b8fb0', trim: '#bfe8f2' },
  { id: 'arcade', name: 'Arcade', sign: '★ ARCADE ★', x: 256, w: 100, wall: '#3b2f6b', roof: '#6a4fb0', trim: '#ff9ee0' },
  { id: 'photo', name: 'Photobooth', sign: 'PHOTOBOOTH', x: 376, w: 90, wall: '#7a6fae', roof: '#a99bdc', trim: '#fff0fa' }
]
export const LAMPS = [[122,160],[240,160],[366,160],[60,262],[420,262]]
const TREES = [[20,250],[105,278],[170,248],[310,252],[370,282],[460,248],[240,288]]
export const BENCHES = [[128,244],[336,238]]

function bush(g, x, y, rad, flower) {
  for (let i = 0; i < rad * 7; i++) {
    const dx = rnd(rad*2) - rad, dy = rnd(rad*2) - rad
    if (dx*dx + dy*dy < rad*rad) r(g, ['#20345a','#2c4870','#3a5c86'][dy < -rad/3 ? 2 : rnd(2)], x+dx, y+dy, 4, 4)
  }
  if (flower) for (let i = 0; i < rad; i++) { const a = x+rnd(rad*2)-rad, b = y+rnd(rad)-rad/2; r(g,flower,a-1,b,3,1); r(g,flower,a,b-1,1,3); r(g,'#ffe3a0',a,b,1,1) }
}
function window_(g, x, y, w, h) {
  box(g, '#ffd99a', x, y, w, h); r(g,'#fff0c8',x,y,w,h/3)
  r(g,'#8a6a70',x+w/2,y,1,h); r(g,'#8a6a70',x,y+h/2,w,1)
}

export function drawCity() {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d'); seed = 7
  r(g,'#1b2148',0,0,W,110)
  for (let i = 0; i < 70; i++) r(g,'#d8dcff',rnd(W),rnd(40),1,1)
  r(g,'#424b7c',0,108,W,70)                                   // trotoar
  for (let y = 108; y < 178; y += 10) for (let x = (y%20 ? -8 : 0); x < W; x += 16) { r(g,'#4c568a',x+1,y+1,14,8); r(g,'#5d68a0',x+1,y+1,14,1) }
  r(g,'#8f98c8',0,178,W,4); r(g,'#252b4c',0,182,W,42); r(g,'#8f98c8',0,224,W,4)
  for (let x = 8; x < W; x += 34) r(g,'#d9c98f',x,202,16,2)
  for (let y = 184; y < 222; y += 9) r(g,'#c9cdea',226,y,28,4)  // zebra cross
  r(g,'#2b4466',0,228,W,72)                                     // taman
  for (let i = 0; i < 500; i++) r(g,rnd(2)?'#35547a':'#243a5a',rnd(W),228+rnd(72),2,2)
  r(g,'#4c568a',224,228,32,72); for (let y = 232; y < 300; y += 9) r(g,'#5d68a0',227,y,26,1)

  for (const p of PLACES) {
    const { x, w, wall, roof, trim } = p, top = 34
    box(g, wall, x, top, w, 76)
    for (let y = top+4; y < 108; y += 7) r(g,'#0002',x,y,w,1)
    box(g, roof, x-4, top-10, w+8, 14); for (let i = x-4; i < x+w+4; i += 8) r(g,'#0003',i,top-10,1,14)
    box(g, '#1d2142', x+6, top+9, w-12, 16, trim); text(g, p.sign, x+w/2, top+20, trim, 9)
    const awn = top+30
    for (let i = 0; i < w-4; i += 8) { r(g, i%16 ? trim : roof, x+2+i, awn, Math.min(8,w-4-i), 8); r(g, i%16 ? trim : roof, x+4+i, awn+8, 4, 2) }
    const dx = x + w/2 - 10
    window_(g, x+7, 77, 22, 22); window_(g, x+w-29, 77, 22, 22)
    box(g,'#ffe2ad',dx,76,20,34); r(g,trim,dx+9,76,2,34); r(g,'#161b38',dx+6,93,2,3)
    r(g,'#ffd99a22',dx-6,110,32,12)
    if (p.id === 'ramen') { for (const lx of [x+33, x+w-37]) { box(g,'#e8646c',lx,77,6,10); r(g,'#ffd99a',lx+1,80,4,3) } for (let i=0;i<3;i++) box(g,'#9a5670',dx+i*7,76,6,11) }
    if (p.id === 'drink') for (const vx of [x+5, x+w-27]) { box(g,'#7fa8e8',vx,74,22,36); box(g,'#e8fbff',vx+3,77,16,18); for (let i=0;i<9;i++) r(g,['#ff8fa8','#ffd36e','#6fd0b0'][i%3],vx+5+(i%3)*5,79+(i/3|0)*6,3,4); r(g,'#161b38',vx+5,101,12,3) }
    if (p.id === 'arcade') { for (let i=0;i<w;i+=10) r(g,['#ff9ee0','#8fe8ff','#ffe38a'][(i/10)%3],x+i+3,top-4,3,3); for (const ax of [x+10,x+w-24]) { box(g,'#1d2142',ax,80,14,14); r(g,'#8fe8ff',ax+3,83,3,3); r(g,'#ff9ee0',ax+8,88,3,3) } }
    if (p.id === 'photo') { r(g,'#d9668f',dx,76,9,34); for (let i=0;i<9;i+=3) r(g,'#b04a75',dx+i,76,1,34); text(g,'♥',dx+15,92,'#d9668f',10) }
    for (const px of [dx-9, dx+29]) { box(g,'#8a6a80',px-3,102,8,8); bush(g,px+1,97,6) }
  }
  for (const x of [123,240,366]) { bush(g,x,70,13,'#e9c8ff'); bush(g,x,100,9,'#ffc2dc') }
  for (const [x,y] of TREES) { box(g,'#4a3550',x-3,y-6,7,14); bush(g,x,y-20,19,'#ffc2dc') }
  for (const x of [55,190,300,430]) { box(g,'#596294',x-20,166,40,8); bush(g,x-9,163,8,'#c9b6ff'); bush(g,x+9,163,8,'#ffd2e8') }
  for (const [x,y] of BENCHES) { box(g,'#9a6b62',x-18,y-10,36,5); box(g,'#b98272',x-18,y-2,36,6); r(g,'#161b38',x-15,y+4,3,6); r(g,'#161b38',x+12,y+4,3,6) }
  for (const [x,y] of LAMPS) {
    const gl = g.createRadialGradient(x,y-42,2,x,y-30,38); gl.addColorStop(0,'#ffd98a66'); gl.addColorStop(1,'#ffd98a00')
    r(g,gl,x-40,y-72,80,84); box(g,'#232950',x-1,y-38,3,40); box(g,'#ffe3a0',x-4,y-47,9,9); r(g,'#232950',x-5,y-50,11,3)
  }
  return c
}

// Karakter: dir 0 bawah, 1 atas, 2 kiri, 3 kanan
export function drawPerson(g, who, x, y, dir = 0, step = 0) {
  g.save(); g.translate(x|0, y|0); if (dir === 3) g.scale(-1, 1)
  const hij = who === 'wardah', back = dir === 1, side = dir > 1
  const o = '#141833', skin = '#ffd9c4', hair = hij ? '#35477a' : '#2a2436'
  r(g,'#0005',-7,-1,14,3)
  const bob = step === 1 || step === 3 ? -1 : 0
  box(g, hij?'#232849':'#262a40', -5, -8, 4, step===1?6:7, o); box(g, hij?'#232849':'#262a40', 1, -8, 4, step===3?6:7, o)
  r(g,'#eef0ff',-5,step===1?-3:-2,4,2); r(g,'#eef0ff',1,step===3?-3:-2,4,2)
  g.translate(0, bob)
  if (hij) box(g,'#232849',-6,-10,12,4,o)
  box(g, hij?'#8fb0e8':'#9cc0ee', -6, -16, 12, 8, o)
  if (!hij && !back) r(g,'#f4f2ff',-2,-16,4,8)
  if (!hij && back) box(g,'#2c3050',-4,-15,8,7,o)
  if (hij && !side) box(g,'#f3e6c8',-8,-12,4,5,o)
  box(g, hair, -8, -30, 16, hij?15:12, o); r(g,hair,-6,-32,12,2)
  if (!back) {
    const f = side ? -3 : 0
    r(g,skin,-5+f,-26,10,9)
    if (!hij) { r(g,hair,-5+f,-26,4,2); r(g,hair,2+f,-26,3,2) }
    for (const ex of side ? [-6] : [-4, 2]) { r(g,'#3a3560',ex,-22,2,3); r(g,'#fff',ex,-22,1,1); if (!hij) { g.strokeStyle = o; g.lineWidth = 1; g.strokeRect(ex-.5,-23.5,3,5) } }
    r(g,'#f29aa6',-5+f,-19,2,1); if (!side) r(g,'#f29aa6',3,-19,2,1)
  }
  if (hij) { r(g,'#bcd8ff',-8,-28,3,3); r(g,'#bcd8ff',-4,-28,3,3); r(g,'#fff',-5,-27,1,1); r(g,hair,-5,-17,10,3) }
  g.restore()
}
