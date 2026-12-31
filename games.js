import { drawPerson } from './art.js'

const alive = el => el.isConnected && !el.closest('[hidden]')
const pick = a => a[Math.random()*a.length|0]
function intro(box, text, start) {
  box.innerHTML = `<p>${text}</p><button class="btn">Mulai</button>`
  box.querySelector('button').onclick = start
}
function lose(box, text, again) {
  box.innerHTML = `<p>${text}</p><button class="btn">Coba lagi</button>`
  box.querySelector('button').onclick = again
}
// arena: gerak pakai mouse/sentuh atau panah / A D
function arena(box, frame) {
  box.innerHTML = '<p></p><canvas class="photo" width="180" height="200" style="touch-action:none;background:#161b3c"></canvas>'
  const c = box.querySelector('canvas'), g = c.getContext('2d'), keys = {}, me = { x: 90 }
  const down = e => keys[e.key.toLowerCase()] = true, up = e => keys[e.key.toLowerCase()] = false
  addEventListener('keydown', down); addEventListener('keyup', up)
  c.onpointermove = c.onpointerdown = e => { const r = c.getBoundingClientRect(); me.x = (e.clientX - r.left) / r.width * 180 }
  let last = performance.now()
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now
    me.x += (!!(keys.arrowright || keys.d) - !!(keys.arrowleft || keys.a)) * 140 * dt
    me.x = Math.max(12, Math.min(168, me.x))
    g.clearRect(0,0,180,200); g.textAlign = 'center'; g.textBaseline = 'middle'
    if (alive(c) && frame(g, dt, me, t => box.querySelector('p').textContent = t) !== false) return requestAnimationFrame(tick)
    removeEventListener('keydown', down); removeEventListener('keyup', up)
  }
  requestAnimationFrame(tick)
}
const put = (g, s, x, y, size = 18) => { g.font = size + 'px sans-serif'; g.fillStyle = '#fff'; g.fillText(s, x, y) }

export const activities = {
  // Masak 3 pesanan sebelum waktunya habis
  ramen(box, win, beep) {
    const all = ['🥚 Telur','🥩 Chashu','🌿 Nori','🌽 Jagung','🍥 Naruto','🌶️ Cabai']
    intro(box, 'Jadi koki! Selesaikan 3 pesanan. Pesanan cuma terlihat sebentar, lalu hilang.', () => {
      let round = 0
      const next = () => {
        const order = Array.from({length: 3 + round}, () => pick(all)); let i = 0, left = 12
        box.innerHTML = `<p>Pesanan ${round+1}/3</p><p class="note">${order.join(' → ')}</p><p class="time"></p><div></div>`
        setTimeout(() => {
          if (!alive(box)) return
          const note = box.querySelector('.note'), time = box.querySelector('.time')
          note.textContent = '🍜'
          box.querySelector('div').innerHTML = all.map(t => `<button class="btn">${t}</button>`).join('')
          const timer = setInterval(() => {
            if (!alive(time)) return clearInterval(timer)
            time.textContent = `⏱ ${--left} detik`
            if (left <= 0) { clearInterval(timer); lose(box, 'Ramennya keburu dingin!', next) }
          }, 1000)
          box.querySelectorAll('button').forEach(b => b.onclick = () => {
            if (b.textContent !== order[i]) { clearInterval(timer); beep(160,.3); return lose(box, 'Salah topping!', next) }
            beep(500 + ++i*80); note.textContent = '🍜 ' + order.slice(0,i).map(s => s.split(' ')[0]).join('')
            if (i === order.length) { clearInterval(timer); ++round === 3 ? win() : next() }
          })
        }, 2500)
      }
      next()
    })
  },
  // Tangkap bahan boba, hindari yang lain
  drink(box, win, beep) {
    intro(box, 'Tangkap 🧋🥛🧊 sebanyak 15. Hindari ☕ dan 🌶️! Geser jari/mouse atau pakai panah.', () => {
      let score = 0, life = 3, wait = 0; const items = []
      arena(box, (g, dt, me, say) => {
        if ((wait -= dt) <= 0) { wait = .55 - score*.015; const bad = Math.random() < .3; items.push({ x: 15 + Math.random()*150, y: -10, bad, s: pick(bad ? ['☕','🌶️'] : ['🧋','🥛','🧊']) }) }
        for (const it of [...items]) {
          it.y += (70 + score*4) * dt; put(g, it.s, it.x, it.y)
          if (it.y > 168 && it.y < 188 && Math.abs(it.x - me.x) < 18) { it.bad ? (life--, beep(160,.2)) : (score++, beep(600+score*30)); items.splice(items.indexOf(it),1) }
          else if (it.y > 210) items.splice(items.indexOf(it),1)
        }
        put(g, '🥤', me.x, 182, 28); say(`Bahan ${score}/15 · ${'♥'.repeat(Math.max(0,life))}`)
        if (score >= 15) { win(); return false }
        if (life <= 0) { lose(box, 'Minumannya kacau!', () => activities.drink(box, win, beep)); return false }
      })
    })
  },
  // Tembak meteor luar angkasa, lalu kalahkan bos
  arcade(box, win, beep) {
    intro(box, 'Misi luar angkasa! Hancurkan 15 meteor, lalu kalahkan bosnya. Tembakan otomatis.', () => {
      let score = 0, life = 3, wait = 0, cool = 0, boss = null; const rocks = [], shots = []
      arena(box, (g, dt, me, say) => {
        if ((cool -= dt) <= 0) { cool = .25; shots.push({ x: me.x, y: 170 }) }
        if (!boss && (wait -= dt) <= 0) { wait = .7; rocks.push({ x: 15 + Math.random()*150, y: -10, v: 45 + score*4 }) }
        if (!boss && score >= 15) { boss = { x: 90, y: 28, hp: 20, t: 0, fire: 1 }; rocks.length = 0 }
        if (boss) {
          boss.t += dt; boss.x = 90 + Math.sin(boss.t*1.6)*65; put(g, '👾', boss.x, boss.y, 36)
          if ((boss.fire -= dt) <= 0) { boss.fire = .9; rocks.push({ x: boss.x, y: 45, v: 110 }) }
        }
        for (const s of [...shots]) {
          s.y -= 220*dt; g.fillStyle = '#ffe38a'; g.fillRect(s.x-1, s.y, 3, 7)
          const hit = rocks.find(r => Math.abs(r.x-s.x) < 11 && Math.abs(r.y-s.y) < 11)
          if (hit) { rocks.splice(rocks.indexOf(hit),1); score++; beep(500,.05) }
          else if (boss && Math.abs(boss.x-s.x) < 18 && Math.abs(boss.y-s.y) < 16) { boss.hp--; beep(800,.04) }
          else if (s.y > 0) continue
          shots.splice(shots.indexOf(s),1)
        }
        for (const r of [...rocks]) {
          r.y += r.v*dt; put(g, '☄️', r.x, r.y)
          if (r.y > 168 && r.y < 190 && Math.abs(r.x-me.x) < 14) { life--; beep(160,.2); rocks.splice(rocks.indexOf(r),1) }
          else if (r.y > 210) rocks.splice(rocks.indexOf(r),1)
        }
        put(g, '🚀', me.x, 180, 24)
        say(`${boss ? 'Bos: ' + Math.max(0,boss.hp) : 'Meteor ' + score + '/15'} · ${'♥'.repeat(Math.max(0,life))}`)
        if (boss && boss.hp <= 0) { win(); return false }
        if (life <= 0) { lose(box, 'Roketnya jatuh!', () => activities.arcade(box, win, beep)); return false }
      })
    })
  }
}

// Photostrip 3 jepretan dengan hitung mundur
export function photobooth(box, done) {
  box.innerHTML = '<p>Pilih gaya, lalu siap-siap! Isi 3 foto.</p><canvas class="photo" width="120" height="244" style="max-height:45vh;width:auto"></canvas><div><button class="btn" data-p="♥">Hati</button><button class="btn" data-p="✌">Peace</button><button class="btn" data-p="★">Bintang</button><button class="btn" data-p="🎂">Kue</button></div><button class="btn" id="redo">Ulang</button><button class="btn" id="dl" disabled>Simpan foto</button><button class="btn" id="ok" disabled>Selesai</button>'
  const c = box.querySelector('canvas'), g = c.getContext('2d'), p = box.querySelector('p')
  const dl = box.querySelector('#dl'), ok = box.querySelector('#ok')
  let n = 0, busy = false, run = 0
  const reset = () => {
    run++; n = 0; busy = false; dl.disabled = ok.disabled = true
    g.fillStyle = '#f3efff'; g.fillRect(0,0,120,244); g.fillStyle = '#cfc9ee'
    for (let i = 0; i < 3; i++) g.fillRect(8, 8+i*72, 104, 66)
    g.textAlign = 'center'; g.fillStyle = '#2a2f5c'; g.font = '9px monospace'
    g.fillText('Midnight City ♥', 60, 230); g.fillText(new Date().toLocaleDateString('id-ID'), 60, 240)
  }
  const snap = s => {
    const y = 8 + n*72, jump = n === 1 ? 6 : 0
    g.save(); g.beginPath(); g.rect(8,y,104,66); g.clip()
    g.fillStyle = ['#8f86c8','#5b7fb8','#c98bb0'][n]; g.fillRect(8,y,104,66)
    g.translate(8,y); g.scale(1.7,1.7)
    drawPerson(g,'wardah',20,40-jump); drawPerson(g,'jevon',41,40, 0, n === 2 ? 1 : 0)
    g.restore(); g.font = '15px sans-serif'; g.fillStyle = '#fff'; g.fillText(s, 60, y+15)
    if (++n === 3) { dl.disabled = ok.disabled = false; p.textContent = 'Jadi! Simpan fotonya, ya.' }
  }
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    if (busy || n === 3) return
    busy = true; let t = 3; const mine = run; p.textContent = '3…'
    const timer = setInterval(() => {
      if (!alive(p) || mine !== run) return clearInterval(timer)
      if (--t) return p.textContent = t + '…'
      clearInterval(timer); busy = false; p.textContent = 'Cekrek! Pilih gaya berikutnya.'; snap(b.dataset.p)
    }, 600)
  })
  box.querySelector('#redo').onclick = () => { reset(); p.textContent = 'Pilih gaya.' }
  dl.onclick = () => { const big = document.createElement('canvas'); big.width = 600; big.height = 1220; const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(c,0,0,600,1220); const a = document.createElement('a'); a.href = big.toDataURL(); a.download = 'kenangan-midnight-city.png'; a.click() }
  ok.onclick = done
  reset()
}
