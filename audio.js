// Lagu: public/lagu.mp3 · Voice note: public/suara.m4a atau public/suara.mp3
const lagu = new Audio('/lagu.mp3')
lagu.loop = true
lagu.volume = 0.4

const tombol = document.createElement('button')
tombol.className = 'btn'
tombol.style.cssText = 'position:fixed;right:10px;bottom:100px;z-index:6'
const label = () => tombol.textContent = lagu.paused ? '♪ Putar lagu' : '♪ Jeda lagu'
lagu.onplay = lagu.onpause = label
label()
tombol.onclick = () => lagu.paused ? lagu.play().catch(() => {}) : lagu.pause()
document.body.append(tombol)

// lagu mulai saat tombol "Mulai jalan-jalan" diklik
document.addEventListener('click', e => {
  if (e.target.closest('#title button')) lagu.play().catch(() => {})
})
