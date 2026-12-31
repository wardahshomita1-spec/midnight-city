// Lagu: public/lagu.mp3 · Voice note: public/suara.m4a atau public/suara.mp3
export const lagu = new Audio('/lagu.mp3')
lagu.loop = true
lagu.volume = 0.4

// lagu mulai saat tombol "Mulai jalan-jalan" diklik
document.addEventListener('click', e => {
  if (e.target.closest('#title button')) lagu.play().catch(() => {})
})
