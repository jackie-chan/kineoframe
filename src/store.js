import { shallowReactive } from 'vue'
import { sample } from './engine/sample.js'
import { stats } from './engine/gpx.js'

export const home = () => ({ stats: { x: 0, y: 0, s: 1 }, prof: { x: 0, y: 0, s: 1 }, route: { x: 0, y: 0, s: 1 } })

export const S = shallowReactive({
  act: stats(sample()), media: null, solid: true,
  sel: ['dist', 'time', 'pace', 'route'], style: 'Stack', anim: true,
  unit: 'km', col: '#ffffff', font: 'Montserrat', fx: 'shadow', motion: 'count',
  pos: home(), picked: null, size: 100, recording: false, t0: performance.now(),
  msg: 'Showing a sample activity. Import your own GPX file.'
})
export const restart = () => { S.t0 = performance.now() }
