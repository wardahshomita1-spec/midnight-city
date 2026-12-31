import './style.css'
import { W, H, PLACES, LAMPS, BENCHES, drawCity, drawPerson } from './art.js'
import { activities, photobooth } from './games.js'
import { lagu } from './audio.js'
const KEY = 'midnight-city-v2'
// UBAH ISI SURAT DAN PESAN DI SINI
const PIECES = {
  ramen: 'Semoga hari-harimu selalu hangat, seperti semangkuk ramen di malam dingin.',
  drink: 'Semoga selalu ada hal manis kecil yang menyegarkan harimu.',
  arcade: 'Semoga kamu berani mencoba lagi, dan menang di hal yang kamu perjuangkan.',
  photo: 'Semoga kenangan baik selalu bisa kamu buka kapan pun kamu rindu.'
}
const LETTER = 'happyyy birthdayyyy, sayangggg!! ♡,\n\nhappyyy birthdayyy, ayyyy!! akhirnyaa hari yang kamu tunggu-tunggu dateng jugaaa. hari ini tentang kamu, jadii aku mau doain banyak banget hal baik buat kamuuu. semoga di umur yang baru ini, kamu selalu dikasih kesehatan, kebahagiaan, umur yang berkah, dan hati yang selalu dikuatkan dalam keadaan apa pun. semoga segala urusan kamu dimudahkan, apa pun yang lagi kamu usahain bisa berjalan dengan lancar, dan satu per satu hal yang kamu impikan bisa tercapai. semoga kamu selalu dikelilingi orang-orang baik, dijauhkan dari hal-hal yang menyakitkan, dan selalu punya alasan buat tersenyum setiap harinya.\n\naku juga berharap kamu bisa terus tumbuh jadi seseorang yang lebih baik, tanpa harus kehilangan diri kamu sendiri. kalau nanti ada hari-hari yang terasa berat, semoga kamu selalu punya kekuatan buat melewatinya. kalau ada hal yang belum berhasil kamu dapatkan sekarang, semoga kamu nggak buru-buru menyerah, karena aku percaya setiap hal punya waktunya masing-masing. jangan lupa istirahat, jangan terlalu keras sama diri sendiri, dan jangan lupa menghargai setiap langkah kecil yang udah kamu lewatin. aku harap kamu selalu bangga sama diri kamu sendiri, bahkan untuk hal-hal kecil yang mungkin nggak semua orang lihat. semoga Allah selalu menjaga kamu di mana pun kamu berada, melindungi setiap langkah kamu, melapangkan rezeki kamu, dan mengabulkan doa-doa baik yang selama ini kamu simpan.\n\noh iyaaa, tentang hadiah iniii. aku sebenernya pengen banget bisa ngasih sesuatu secara langsung, datang ke tempat kamu, dan lihat ekspresi kamu pas nerimanya. tapi untuk sekarang, aku cuma bisa ngasih hadiah lewat cara seperti iniii. aku memang belum bisa hadir secara langsung di sana, tapi aku bikin ini dengan sungguh-sungguh dan sepenuh hati. aku pengen, walaupun kita lagi ada di tempat yang berbeda, setidaknya lewat hadiah kecil ini kita bisa ngerasain seolah-olah sedang ada di satu tempat yang sama. semoga setiap bagian dari hadiah ini bisa bikin kamu senang dan ngerasa kalau hari spesial kamu tetap dirayakan dengan cara yang istimewa.\n\nterima kasih udah jadi seseorang yang tulus, yang selalu berusaha hadir, yang mau nemenin, dan yang nggak ragu buat berkomunikasi dengan baik. aku bersyukur bisa kenal kamu dan punya kesempatan buat menyayangi seseorang seperti kamu. kamu adalah orang yang sangat berarti buat aku, dan aku harap kamu nggak pernah meragukan betapa berharganya diri kamu.\n\nsemoga ke depannya kita masih bisa terus belajar, bertumbuh, dan saling mendukung. aku juga punya harapan besar buat kita, semoga kalau memang Allah mengizinkan, suatu hari nanti jarak ini bukan lagi jadi penghalang dan kita bisa dipertemukan secara langsung. tapi untuk hari ini, aku mau kamu menikmati hari spesial kamu, yaaa. jangan terlalu mikirin hal-hal yang bikin pusing dulu. hari ini kamu pantas bahagiaaa!!\n\nsekali lagiii, selamat ulang tahun, sayanggg. semoga tahun ini membawa lebih banyak cerita baik, kesempatan baru, dan kebahagiaan yang nggak pernah kamu sangka-sangka.\n\nDari micaaaa ♡';
const SHOP = [['flower','Buket bunga biru',30],['star','Toples bintang',50],['cake','Kue ulang tahun mini',60]]

const fresh = () => ({ done: [], coins: 20, items: [], sound: true })
let save = fresh()
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) } } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch {} hud() }

document.querySelector('#app').innerHTML = `
<canvas id="view"></canvas>
<header>${['wardah','jevon'].map(n => `<div class="panel card"><canvas width="26" height="24" data-face="${n}"></canvas><div><b>${n==='wardah'?'Wardah':'Jevon'} ♡</b><small class="lv"></small><span class="hearts"></span></div></div>`).join('')}
<div class="panel clock"><b id="time"></b><small id="date"></small></div></header>
<nav class="panel">${[['explore','▶ Jelajahi Kota'],['shop','⌂ Toko'],['photo','◉ Photobooth'],['settings','⚙ Pengaturan'],['exit','⇥ Keluar']].map(([a,t])=>`<button data-a="${a}">${t}</button>`).join('')}</nav>
<div class="panel quest" id="quest"></div>
<button id="act" class="panel" hidden></button>
<div id="joystick-zone">
  <div id="joystick">
    <div id="stick"></div>
  </div>
</div>
<div class="help">WASD / panah: jalan · E: interaksi</div>
<section id="talk" class="panel" hidden><canvas width="26" height="24"></canvas><div><b></b><p></p><div class="choices"></div></div></section>
<div id="modal" hidden><div class="panel"><button class="x" aria-label="Tutup">×</button><h2></h2><div class="body"></div></div></div>
<div id="title"><h1>Midnight City ♡</h1><p>Petualangan ulang tahun untuk Jevon</p><button class="btn">Mulai jalan-jalan</button></div>`
const $ = s => document.querySelector(s)

function face(c, who) { const g = c.getContext('2d'); g.clearRect(0,0,26,24); drawPerson(g, who, 13, 37) }
document.querySelectorAll('[data-face]').forEach(c => face(c, c.dataset.face))

let ac
function beep(f = 520, t = .08) {
  if (!save.sound) return
  ac ||= new AudioContext(); const o = ac.createOscillator(), v = ac.createGain()
  o.type = 'square'; o.frequency.value = f; v.gain.value = .03; o.connect(v).connect(ac.destination); o.start(); o.stop(ac.currentTime + t)
}

function hud() {
  const n = save.done.length
  document.querySelectorAll('.lv').forEach(e => e.textContent = `Lv. ${n+1} · ${save.coins} koin`)
  document.querySelectorAll('.hearts').forEach(e => e.textContent = '♥'.repeat(n+1))
  $('#quest').innerHTML = `<b>Kenangan ${n}/4</b>` + PLACES.map(p => `<span>${save.done.includes(p.id)?'✔':'◇'} ${p.name}</span>`).join('') + (n===4 ? '<button class="btn" id="gift">Buka kejutan</button>' : '')
  $('#gift')?.addEventListener('click', finale)
}

function modal(title, html = '') {
  stopTalk(); for (const k in keys) keys[k] = false
  $('#modal h2').textContent = title; $('#modal .body').innerHTML = html; $('#modal').hidden = false
  return $('#modal .body')
}
const close = () => { $('#modal').hidden = true }
$('#modal .x').onclick = close

function talk(who, line, choices) {
  const t = $('#talk'); t.hidden = false
  face(t.querySelector('canvas'), who === 'Jevon' ? 'jevon' : 'wardah')
  t.querySelector('b').textContent = who; t.querySelector('p').textContent = line
  const box = t.querySelector('.choices'); box.innerHTML = ''
  for (const [label, fn] of choices || [['Lanjut ♥', stopTalk]]) {
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label
    b.onclick = () => { beep(); stopTalk(); fn() }; box.append(b)
  }
}
function stopTalk() { $('#talk').hidden = true }

function complete(id) {
  const first = !save.done.includes(id)
  if (first) save.done.push(id)
  save.coins += first ? 30 : 5; store(); beep(880, .25)
  const b = modal('Kenangan tersimpan ♡', `<p class="note">“${PIECES[id]}”</p><p>+${first?30:5} koin</p><button class="btn">${save.done.length===4?'Buka kejutan terakhir':'Lanjut jalan'}</button>`)
  b.querySelector('.btn').onclick = () => save.done.length === 4 ? finale() : close()
}

function finale() {
  const gifts = SHOP.filter(s => save.items.includes(s[0])).map(s => s[1])
  const b = modal('Selamat ulang tahun, Jevon!', `<p class="note">${LETTER}</p><p>${Object.values(PIECES).join(' ')}</p><button class="btn">Buka hadiah</button>`)
  b.querySelector('.btn').onclick = () => {
    [523,659,784,1046].forEach((f,i) => setTimeout(() => beep(f,.2), i*180))
    const e = modal('Hadiahmu ★', `<div class="gift">🎂</div><p>Voucher satu traktiran ramen bersama.${gifts.length ? ' Bonus: ' + gifts.join(', ') + '.' : ''}</p><p>Kota ini akan selalu menyala untukmu. Tamat ♡</p>` + '<i class="spark"></i>'.repeat(24) + '<button class="btn">Kembali ke kota</button>')
    e.querySelectorAll('.spark').forEach((s,i) => s.style.cssText = `left:${(i*37)%100}%;animation-delay:${i/9}s`)
    e.querySelector('.btn').onclick = close
  }
}

function shop() {
  const b = modal('Toko Hadiah', `<p>Koinmu: ${save.coins}. Barang yang dibeli muncul di hadiah akhir.</p>` + SHOP.map(([id,n,c]) => `<button class="btn" data-id="${id}" ${save.items.includes(id)||save.coins<c?'disabled':''}>${n} (${save.items.includes(id)?'dimiliki':c+' koin'})</button>`).join(''))
  b.querySelectorAll('[data-id]').forEach(el => el.onclick = () => { const s = SHOP.find(s => s[0] === el.dataset.id); save.coins -= s[2]; save.items.push(s[0]); store(); beep(760); shop() })
}

function settings() {
  const b = modal('Pengaturan', `
    <button class="btn" id="snd">Efek suara: ${save.sound?'nyala':'mati'}</button>
    <button class="btn" id="music">♪ ${lagu.paused ? 'Putar lagu' : 'Jeda lagu'}</button>
    <button class="btn" id="reset">Ulangi dari awal</button>
  `)

  b.querySelector('#snd').onclick = () => {
    save.sound = !save.sound
    store()
    settings()
  }

  b.querySelector('#music').onclick = () => {
    if (lagu.paused) {
      lagu.play().catch(() => {})
    } else {
      lagu.pause()
    }
    settings()
  }

  let sure = false
  b.querySelector('#reset').onclick = e => {
    if (!sure) {
      sure = true
      e.target.textContent = 'Klik lagi untuk menghapus progress'
      return
    }
    save = fresh()
    P.x = 240
    P.y = 140
    trail.length = 0
    store()
    close()
  }
}

}
const openPhoto = () => photobooth(modal('Photobooth'), () => complete('photo'))
const menu = {
  explore: () => { close(); talk('Wardah', save.done.length === 4 ? 'Semua kenangan lengkap! Buka kejutannya di daftar misi.' : `Ayo ke ${PLACES.find(p => !save.done.includes(p.id)).name}! Ikuti panah kuning, ya.`) },
  shop, settings, photo: openPhoto, exit: () => { close(); stopTalk(); $('#title').hidden = false }
}
document.querySelectorAll('nav button').forEach(b => b.onclick = () => { b.blur(); beep(); menu[b.dataset.a]() })

// dunia
const P = { x: 240, y: 140, dir: 0, step: 0 }, trail = [], keys = {}
const cat = { x: 268, y: 250 }
const spots = [
  ...PLACES.map(p => ({ x: p.x + p.w/2, y: 118, label: 'Masuk ' + p.name, place: p })),
  { x: cat.x, y: cat.y, label: 'Sapa kucing', run: () => talk('Wardah', 'Meong? Kucingnya lihat kamu terus, Jevon.', [['Elus pelan', () => talk('Jevon', 'Lucu banget. Dia mendengkur!')], ['Kasih salam', () => talk('Jevon', 'Halo, penjaga taman.')]]) },
  ...BENCHES.map(([x,y]) => ({ x, y: y+12, label: 'Duduk di bangku', run: () => talk('Wardah', 'Capek? Kita duduk sebentar, ya. Lampunya cantik dari sini.') }))
]
const near = () => spots.find(s => Math.hypot(s.x - P.x, s.y - P.y) < 22)
function interact() {
  if (!$('#modal').hidden || !$('#title').hidden || !$('#talk').hidden) return
  const s = near(); if (!s) return
  beep()
  if (s.run) return s.run()
  const id = s.place.id
  const line = { ramen: 'Wangi kaldunya enak! Mau bantu masak pesanan kita?', drink: 'Haus, nih. Coba tebak minuman pilihanku.', arcade: 'Berani tanding? Kumpulkan bintangnya!', photo: 'Foto dulu yuk, buat kenang-kenangan.' }[id]
  talk('Wardah', line, [['Ayo!', () => id === 'photo' ? openPhoto() : activities[id](modal(s.place.name), () => complete(id), beep)], ['Nanti dulu', () => talk('Jevon', 'Keliling dulu sebentar, ya.')]])
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase()
  if (k === 'escape') { close(); stopTalk() }
  if (k.startsWith('arrow')) e.preventDefault()
  keys[k] = true; if (k === 'e' && !e.repeat) interact()
})
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false)
addEventListener('blur', () => { for (const k in keys) keys[k] = false })
const zone = $('#joystick-zone')
const joystick = $('#joystick')
const stick = $('#stick')

let joyPointer = null
let joyX = 0
let joyY = 0

function resetJoystick() {
  joyPointer = null
  joyX = 0
  joyY = 0
  joystick.style.display = 'none'
  stick.style.transform = 'translate(-50%, -50%)'

  keys.arrowup = false
  keys.arrowdown = false
  keys.arrowleft = false
  keys.arrowright = false
}

zone.addEventListener('pointerdown', e => {
  if (!$('#modal').hidden || !$('#title').hidden || !$('#talk').hidden) return

  joyPointer = e.pointerId
  zone.setPointerCapture(e.pointerId)

  const rect = zone.getBoundingClientRect()
  joyX = e.clientX - rect.left
  joyY = e.clientY - rect.top

  joystick.style.display = 'block'
  joystick.style.left = `${joyX}px`
  joystick.style.top = `${joyY}px`

  e.preventDefault()
})

zone.addEventListener('pointermove', e => {
  if (e.pointerId !== joyPointer) return

  const rect = joystick.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2

  let dx = e.clientX - centerX
  let dy = e.clientY - centerY

  const distance = Math.hypot(dx, dy)
  const max = 38

  if (distance > max) {
    dx = dx / distance * max
    dy = dy / distance * max
  }

  stick.style.transform =
    `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`

  keys.arrowleft = dx < -12
  keys.arrowright = dx > 12
  keys.arrowup = dy < -12
  keys.arrowdown = dy > 12

  e.preventDefault()
})

zone.addEventListener('pointerup', resetJoystick)
zone.addEventListener('pointercancel', resetJoystick)
$('#act').onclick = interact
$('#title button').onclick = () => { $('#title').hidden = true; beep(660); talk('Wardah', 'Kota ini… terlihat indah di malam hari, ya? Ada empat tempat yang mau kudatangi bareng kamu.') }

const view = $('#view'), g = view.getContext('2d'); let city = drawCity(), scale = 3
function resize() { scale = Math.max(innerWidth / W, innerHeight / H); view.width = innerWidth; view.height = innerHeight }
addEventListener('resize', resize); resize()
document.fonts.ready.then(() => city = drawCity())

const blocked = (x, y) => x < 10 || x > W-10 || y < 116 || y > H-4 || BENCHES.some(([bx,by]) => Math.abs(x-bx) < 22 && Math.abs(y-by) < 6) || LAMPS.some(([lx,ly]) => Math.abs(x-lx) < 6 && Math.abs(y-ly) < 4)
let last = 0
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now
  const busy = !$('#modal').hidden || !$('#title').hidden
  let dx = busy ? 0 : !!(keys.d || keys.arrowright) - !!(keys.a || keys.arrowleft)
  let dy = busy ? 0 : !!(keys.s || keys.arrowdown) - !!(keys.w || keys.arrowup)
  const moving = dx || dy
  if (moving) {
    stopTalk()
    const v = 70 * dt / Math.hypot(dx, dy)
    P.dir = dx ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0)
    if (!blocked(P.x + dx*v, P.y)) P.x += dx*v
    if (!blocked(P.x, P.y + dy*v)) P.y += dy*v
    P.step = (now / 130 | 0) % 4
    trail.push({ ...P }); if (trail.length > 18) trail.shift()
  } else P.step = 0
  const j = trail.length > 1 ? { ...trail[0], step: moving ? trail[0].step : 0 } : { x: P.x + 18, y: P.y, dir: 0, step: 0 }

  const vw = view.width / scale, vh = view.height / scale
  const cx = Math.round(Math.max(0, Math.min(W - vw, P.x - vw/2))), cy = Math.round(Math.max(0, Math.min(H - vh, P.y - vh/2)))
  g.setTransform(scale,0,0,scale,-cx*scale,-cy*scale); g.imageSmoothingEnabled = false
  g.drawImage(city, 0, 0)
  g.fillStyle = '#d8c4b0'; g.fillRect(cat.x-6,cat.y-7,11,7); g.fillRect(cat.x+2,cat.y-13,8,8); g.fillRect(cat.x+2,cat.y-15,2,3); g.fillRect(cat.x+8,cat.y-15,2,3); g.fillRect(cat.x-9,cat.y-12+((now/500|0)%2),3,9)
  g.fillStyle = '#161b38'; g.fillRect(cat.x+4,cat.y-10,1,2); g.fillRect(cat.x+7,cat.y-10,1,2)
  ;[['wardah', P], ['jevon', j]].sort((a,b) => a[1].y - b[1].y).forEach(([n,p]) => drawPerson(g, n, p.x, p.y, p.dir, p.step))

  const bounce = Math.sin(now/200)*2
  g.textAlign = 'center'; g.font = '600 12px "Pixelify Sans",monospace'; g.fillStyle = '#ffe38a'
  for (const p of PLACES) g.fillText(save.done.includes(p.id) ? '♥' : '▼', p.x + p.w/2, 20 + bounce)
  const s = !busy && near()
  if (s) { g.fillStyle = '#fff'; g.fillRect(P.x-7, P.y-48+bounce, 14, 12); g.fillStyle = '#161b38'; g.fillText('E', P.x, P.y-38+bounce) }
  $('#act').hidden = !s || !$('#talk').hidden; if (s) $('#act').textContent = `E · ${s.label}`
  requestAnimationFrame(loop)
}
function clock() { const d = new Date(); $('#time').textContent = '☾ ' + d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}); $('#date').textContent = d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}) }
clock(); setInterval(clock, 5000); hud(); requestAnimationFrame(loop)
