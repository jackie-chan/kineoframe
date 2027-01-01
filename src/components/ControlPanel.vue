<script setup>
import { computed } from 'vue'
import { S, home, restart } from '../store.js'
import { parse, stats } from '../engine/gpx.js'
import { metrics } from '../engine/metrics.js'
import StravaPicker from './StravaPicker.vue'
import Dropdown from './Dropdown.vue'
import Examples from './Examples.vue'
import options from '../options.js'

defineEmits(['image', 'video'])

const hosted = false; 
const fontLook = v => ({ fontFamily: `'${v}'` })
const effects = {
  shadow: { textShadow: '0 3px 6px #000' }, clean: {}, outline: { color: 'transparent', WebkitTextStroke: '1px #fff' },
  neon: { textShadow: '0 0 8px #ff2bd6, 0 0 16px #ff2bd6' }, pop: { textShadow: '3px 3px 0 #ff3d8b' },
  label: { background: '#fff', color: '#0A192F', padding: '0 8px' },
  gradient: { background: 'linear-gradient(#fff 20%, #00D2B4)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' },
  retro: { textShadow: '1px 1px 0 #e8542f, 2px 2px 0 #e8542f, 3px 3px 0 #e8542f' },
  glitch: { textShadow: '-2px 0 #00e5ff, 2px 0 #ff2b5e' }
}
const effectLook = v => ({ fontFamily: `'${S.font}'`, ...effects[v] })
const layouts = [['Stack', '☰ Stack'], ['Grid', '▦ Grid'], ['Ribbon', '▁ Ribbon']]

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
    <h1><img class="l" :src="'./logo.png'" alt="KineoFrame"><img class="d" :src="'./logo-dark.png'" alt="KineoFrame"></h1>
    <br/><Examples />
    <details open><summary>How to use it</summary>
      <ol>
        <li>Import a GPX file, or connect Strava and pick an activity.</li>
        <li>Add your own photo or video.</li>
        <li>Choose what to show, then pick a layout, font and effect.</li>
        <li>Drag and resize on the preview (Full screen helps).</li>
        <li>Save an image or a video.</li>
      </ol>
    </details>
    <p role="status">{{ S.msg }}</p>
    <details open><summary>Activity and background</summary>
      <div class="row">
        <label class="b">Import GPX<input type="file" accept=".gpx" @change="loadGpx"></label>
        <label class="b">Add photo or video<input type="file" accept="image/*,video/*" @change="loadMedia"></label>
        <button @click="clearBg">Clear background</button>
      </div>
      <StravaPicker v-if="!hosted" />
    </details>
    <details><summary>Data to show</summary>
      <div class="row">
        <button v-for="[k, name] in items" :key="k" :aria-pressed="S.sel.includes(k)" @click="toggle(k)">{{ name }}</button>
      </div>
    </details>
    <details open><summary>Style</summary>
      <Dropdown label="Layout" :options="layouts" :model-value="S.style" @update:model-value="set('style', $event)" />
      <Dropdown label="Font" :options="options.font" :model-value="S.font" :look="fontLook" @update:model-value="set('font', $event)" />
      <div class="swatches" role="group" aria-label="Colour">
        <button v-for="[value, name] in options.col" :key="value" :style="{ background: value }" :title="name" :aria-label="name" :aria-pressed="S.col === value" @click="set('col', value)" />
      </div>
      <Dropdown label="Style (text, map and graph)" :options="options.fx" :model-value="S.fx" :look="effectLook" @update:model-value="set('fx', $event)" />
    </details>
    <details><summary>Units and motion</summary>
      <div class="row">
        <select v-for="key in ['unit', 'motion']" :key="key" :value="S[key]" :aria-label="key" @change="set(key, $event.target.value)">
          <option v-for="[value, label] in options[key]" :key="value" :value="value">{{ label }}</option>
        </select>
        <button :aria-pressed="S.anim" @click="set('anim', !S.anim)">{{ S.anim ? 'Animated' : 'Static' }}</button>
      </div>
    </details>
    <details><summary>Move and resize</summary>
      <div class="row">
        <input type="range" min="30" max="250" :value="S.size" :disabled="!S.picked" aria-label="Size" @input="resize">
        <button @click="reset">Reset layout</button>
      </div>
    </details>
    <details open><summary>Export</summary>
      <div class="row">
        <button class="go" @click="$emit('image')">Save image</button>
        <button class="go" @click="$emit('video')">Save video</button>
      </div>
    </details>
  </div>
</template>
