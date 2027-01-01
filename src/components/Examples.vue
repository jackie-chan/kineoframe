<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { drawSample } from '../engine/render.js'
import data from '../engine/samples.js'

// Placeholder scenes, replaced by public/samples/1.jpg, 2.jpg and 3.jpg when present
function scene(sky, glow, hill) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 480)
  g.addColorStop(0, sky); g.addColorStop(1, glow); x.fillStyle = g; x.fillRect(0, 0, 270, 480)
  x.fillStyle = hill
  x.beginPath(); x.moveTo(0, 340); x.bezierCurveTo(80, 260, 160, 400, 270, 300); x.lineTo(270, 480); x.lineTo(0, 480); x.fill()
  return c
}
const looks = [
  { tag: 'Photo', colors: ['#1b2a5c', '#f08a5d', '#101a30'], still: true, opts: { style: 'Stack', font: 'Anton', fx: 'shadow', col: '#ffffff', sel: ['dist', 'time', 'hr', 'route'] } },
  { tag: 'Clip', colors: ['#03121f', '#0b6e69', '#04141c'], opts: { style: 'Grid', font: 'Orbitron', fx: 'neon', col: '#99FF00', sel: ['dist', 'speed', 'pow', 'hr', 'route', 'prof'] } },
  { tag: 'Clip', colors: ['#3a1c71', '#d76d77', '#1c1033'], opts: { style: 'Ribbon', font: 'Bangers', fx: 'pop', col: '#FFD23F', motion: 'bounce', sel: ['dist', 'time', 'pow', 'route', 'prof'] } }
]
const samples = data.map((d, i) => ({ ...looks[i], name: `${looks[i].tag} · ${d.title}`, opts: { ...looks[i].opts, act: d.act } }))
const els = ref([])
let frame, backs
function loop(now) {
  // Only draw while the examples can be seen
  samples.forEach((s, i) => {
    const el = els.value[i], r = el?.getBoundingClientRect()
    if (r?.height && r.bottom > 0 && r.top < innerHeight) drawSample(el.getContext('2d'), { ...s.opts, media: backs[i] }, s.still ? 1 : Math.min(1, (now % 6000) / 4000))
  })
  frame = requestAnimationFrame(loop)
}
onMounted(() => {
  backs = samples.map(s => scene(...s.colors))
  samples.forEach((s, i) => { const img = new Image(); img.onload = () => { backs[i] = img }; img.src = `./samples/${i + 1}.jpg` })
  frame = requestAnimationFrame(loop)
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <div class="examples">
    <figure v-for="(s, i) in samples" :key="s.name">
      <canvas :ref="el => els[i] = el" width="270" height="480" :aria-label="'Sample: ' + s.name" />
      <figcaption>{{ s.name }}</figcaption>
    </figure>
  </div>
  <p class="credit">Photos: Grant Ritchie, Satya Deep and Oliver Spicer on Unsplash</p>
</template>
