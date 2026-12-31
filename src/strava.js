import { stats } from './engine/gpx.js'

export async function api(path, options) {
  const r = await fetch(path, options)
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(body.error || 'Couldn’t reach the server'), { status: r.status })
  return body
}

// Turn Strava streams into the same activity shape the GPX import produces
export function toActivity({ summary: s, streams }) {
  const v = (k, i) => streams[k]?.data[i] ?? null
  const start = Date.parse(s.start_date)
  let p = (streams.time?.data ?? []).map((sec, i) => ({
    lat: v('latlng', i)?.[0], lon: v('latlng', i)?.[1], t: start + sec * 1000,
    ele: v('altitude', i), hr: v('heartrate', i), cad: v('cadence', i), pow: v('watts', i), temp: v('temp', i)
  }))
  if (p.length < 2) p = [{ t: start }, { t: start + s.elapsed_time * 1000 }]
  const a = stats(p)
  // Prefer Strava's own totals so the numbers match what the athlete sees there
  return {
    ...a, hasRoute: (streams.latlng?.data.length ?? 0) > 1,
    dist: s.distance, move: s.moving_time || null, elapsed: s.elapsed_time,
    gain: a.gain == null ? null : s.total_elevation_gain,
    max: s.max_speed || null, hr: s.average_heartrate ?? a.hr, mhr: s.max_heartrate ?? a.mhr
  }
}
