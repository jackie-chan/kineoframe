<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { S } from '../store.js'
import { init, draw, boxes } from '../engine/render.js'

const c = ref()
const full = ref(false)
const onKey = e => { if (e.key === 'Escape') full.value = false }
function resize(e) {
  if (!S.picked) return
  S.size = +e.target.value
  S.pos[S.picked].s = S.size / 100
}
const points = new Map()
let ctx, frame, gap = 0

function loop(now) {
  const d = (now - S.t0) / 1000
  draw(S.anim ? Math.min(1, (S.recording ? d : d % 6) / 4) : 1)
  const b = boxes[S.picked]
  if (b && !S.recording) {
    ctx.save(); ctx.shadowBlur = 0; ctx.strokeStyle = '#00D2B4'; ctx.lineWidth = 5; ctx.setLineDash([20, 14])
    ctx.strokeRect(b.x - 12, b.y - 12, b.w + 24, b.h + 24); ctx.restore()
  }
  frame = requestAnimationFrame(loop)
}
onMounted(() => { addEventListener('keydown', onKey); init(c.value); ctx = c.value.getContext('2d'); frame = requestAnimationFrame(loop) })
onUnmounted(() => { cancelAnimationFrame(frame); removeEventListener('keydown', onKey) })

const at = e => {
  const r = c.value.getBoundingClientRect()
  return [(e.clientX - r.left) * 1080 / r.width, (e.clientY - r.top) * 1920 / r.height]
}
function down(e) {
  if (S.recording) return
  c.value.setPointerCapture(e.pointerId)
  const p = at(e); points.set(e.pointerId, p); gap = 0
  if (points.size > 1) return
  S.picked = ['stats', 'prof', 'route'].find(k => {
    const b = boxes[k]
    return b && p[0] > b.x - 30 && p[0] < b.x + b.w + 30 && p[1] > b.y - 30 && p[1] < b.y + b.h + 30
  }) || null
  if (S.picked) S.size = S.pos[S.picked].s * 100
}
function move(e) {
  const old = points.get(e.pointerId)
  if (!old || !S.picked) return
  const p = at(e), t = S.pos[S.picked]; points.set(e.pointerId, p)
  if (points.size === 1) { t.x += p[0] - old[0]; t.y += p[1] - old[1]; return }
  const [a, b] = [...points.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1])
  if (gap) { t.s = Math.min(2.5, Math.max(.3, t.s * d / gap)); S.size = t.s * 100 }
  gap = d
}
const up = e => { points.delete(e.pointerId); gap = 0 }

function save(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  S.msg = 'Export ready: ' + name
}
function saveImage() { draw(1); c.value.toBlob(b => save(b, 'kineoframe.png')) }
function saveVideo() {
  if (S.recording) return
  const type = ['video/mp4', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t))
  if (!type) { S.msg = 'This browser can’t record video. Try Chrome.'; return }
  const video = S.media?.tagName === 'VIDEO' ? S.media : null
  const secs = video && isFinite(video.duration) ? Math.min(15, video.duration) : 6
  const chunks = []
  const rec = new MediaRecorder(c.value.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 })
  if (video) { video.currentTime = 0; video.play() }
  S.recording = true; S.t0 = performance.now(); S.msg = 'Recording. Keep this screen open.'
  rec.ondataavailable = e => chunks.push(e.data)
  rec.onstop = () => { S.recording = false; save(new Blob(chunks, { type }), 'kineoframe.' + type.split('/')[1]) }
  rec.start(); setTimeout(() => rec.stop(), secs * 1000)
}
defineExpose({ saveImage, saveVideo })
</script>

<template>
  <div class="pin" :class="{ full }">
    <div class="bar">
      <input type="range" min="30" max="250" :value="S.size" :disabled="!S.picked" aria-label="Size of selected visual" @input="resize">
      <button @click="full = !full">{{ full ? 'Done' : 'Full screen' }}</button>
    </div>
    <canvas ref="c" width="1080" height="1920" aria-label="Preview"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" />
  </div>
</template>
