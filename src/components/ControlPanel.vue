<script setup>
import { computed } from 'vue'
import { S, home, restart } from '../store.js'
import { parse, stats } from '../engine/gpx.js'
import { metrics } from '../engine/metrics.js'
import StravaPicker from './StravaPicker.vue'
import options from '../options.js'

defineEmits(['image', 'video'])

const items = computed(() => [
  ...metrics(S.act, S.unit).map(m => [m[0], m[1]]),
  ...(S.act.hasRoute !== false ? [['route', 'Route map']] : []),
  ...(S.act.gain != null ? [['prof', 'Elevation profile']] : [])
])
function toggle(k) {
  S.sel = S.sel.includes(k) ? S.sel.filter(v => v !== k) : [...S.sel, k]
  restart()
}
function set(key, value) {
  S[key] = value
  if (key === 'font') document.fonts.load(`40px '${value}'`)
  restart()
}
async function loadGpx(e) {
  const file = e.target.files[0]
  if (!file) return
  const pts = parse(await file.text())
  if (pts.length < 2) { S.msg = 'No track points found in that file.'; return }
  S.act = stats(pts); S.msg = 'Imported ' + file.name; restart()
}
function loadMedia(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  const isVideo = file.type.startsWith('video')
  const el = document.createElement(isVideo ? 'video' : 'img')
  el.onerror = () => { S.msg = 'That file couldn’t be opened. Try a JPG, PNG or MP4.' }
  el[isVideo ? 'onloadeddata' : 'onload'] = () => {
    S.media?.pause?.(); S.media = el; S.solid = true
    if (isVideo) el.play()
  }
  if (isVideo) el.muted = el.loop = el.playsInline = true
  el.src = URL.createObjectURL(file)
}
function clearBg() {
  S.media?.pause?.(); S.media = null; S.solid = false
  S.msg = 'Background cleared. Saved images will be transparent.'
}
function resize(e) {
  S.size = +e.target.value
  S.pos[S.picked].s = S.size / 100
}
function reset() { S.pos = home(); S.picked = null; S.size = 100 }
</script>

<template>
  <div>
    <h1><picture><source srcset="/logo-dark.png" media="(prefers-color-scheme: dark)"><img src="/logo.png" alt="KineoFrame"></picture></h1>
    <p role="status">{{ S.msg }}</p>
    <h2>Activity and background</h2>
    <div class="row">
      <label class="b">Import GPX<input type="file" accept=".gpx" @change="loadGpx"></label>
      <label class="b">Add photo or video<input type="file" accept="image/*,video/*" @change="loadMedia"></label>
      <button @click="clearBg">Clear background</button>
    </div>
    <StravaPicker />
    <h2>Show</h2>
    <div class="row">
      <button v-for="[k, name] in items" :key="k" :aria-pressed="S.sel.includes(k)" @click="toggle(k)">{{ name }}</button>
    </div>
    <h2>Layout</h2>
    <div class="row">
      <button v-for="s in ['Stack', 'Grid', 'Ribbon']" :key="s" :aria-pressed="S.style === s" @click="set('style', s)">{{ s }}</button>
    </div>
    <h2>Move and resize</h2>
    <div class="row">
      <input type="range" min="30" max="250" :value="S.size" :disabled="!S.picked" aria-label="Size" @input="resize">
      <button @click="reset">Reset layout</button>
    </div>
    <h2>Look and motion</h2>
    <div class="row">
      <select v-for="(list, key) in options" :key="key" :value="S[key]" :aria-label="key" @change="set(key, $event.target.value)">
        <option v-for="[value, label] in list" :key="value" :value="value">{{ label }}</option>
      </select>
      <button :aria-pressed="S.anim" @click="set('anim', !S.anim)">{{ S.anim ? 'Animated' : 'Static' }}</button>
    </div>
    <h2>Export</h2>
    <div class="row">
      <button class="go" @click="$emit('image')">Save image</button>
      <button class="go" @click="$emit('video')">Save video</button>
    </div>
  </div>
</template>
