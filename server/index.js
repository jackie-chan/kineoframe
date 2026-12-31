import express from 'express'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const { STRAVA_CLIENT_ID: id, STRAVA_CLIENT_SECRET: secret, BASE_URL = 'http://localhost:3000', PORT = 3000,
  STRAVA_OAUTH = 'https://www.strava.com/oauth', STRAVA_API = 'https://www.strava.com/api/v3' } = process.env
if (!id || !secret) throw new Error('Set STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET')

const file = new URL('../tokens.json', import.meta.url)
let store = {}
try { store = JSON.parse(readFileSync(file)) } catch (e) { if (e.code !== 'ENOENT') throw e }
const persist = () => writeFileSync(file, JSON.stringify(store), { mode: 0o600 })

const app = express()
const cookie = (req, name) => req.headers.cookie?.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1]
const opts = { httpOnly: true, sameSite: 'lax', secure: BASE_URL.startsWith('https'), path: '/' }

async function token(params) {
  const r = await fetch(`${STRAVA_OAUTH}/token`, { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: secret, ...params }) })
  if (!r.ok) throw Object.assign(new Error('Strava sign-in failed'), { status: 401 })
  const t = await r.json()
  return { access: t.access_token, refresh: t.refresh_token, expires: t.expires_at }
}
const pending = new Map()
async function access(sid) {
  const t = Object.hasOwn(store, sid) && store[sid]
  if (!t) throw Object.assign(new Error('Not connected'), { status: 401 })
  if (t.expires > Date.now() / 1000 + 120) return t.access
  if (!pending.has(sid)) pending.set(sid, token({ grant_type: 'refresh_token', refresh_token: t.refresh })
    .then(n => { store[sid] = n; persist(); return n.access }).finally(() => pending.delete(sid)))
  return pending.get(sid)
}
async function strava(sid, path) {
  const r = await fetch(STRAVA_API + path, { headers: { Authorization: `Bearer ${await access(sid)}` } })
  if (r.status === 404 && path.includes('/streams')) return {}
  if (!r.ok) throw Object.assign(new Error(r.status === 429 ? 'Strava rate limit reached. Try again later.' : 'Strava request failed'), { status: r.status })
  return r.json()
}
const route = fn => (req, res) => fn(req, res).catch(e => res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error' }))

app.get('/auth/start', (req, res) => {
  const state = randomBytes(16).toString('hex')
  res.cookie('state', state, { ...opts, maxAge: 600000 })
  res.redirect(`${STRAVA_OAUTH}/authorize?` + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: `${BASE_URL}/auth/callback`, scope: 'activity:read', state }))
})
app.get('/auth/callback', route(async (req, res) => {
  const { code, state, scope = '' } = req.query
  if (!code || state !== cookie(req, 'state') || !scope.includes('activity:read')) return res.redirect('/?strava=denied')
  const sid = randomBytes(32).toString('hex')
  store[sid] = await token({ grant_type: 'authorization_code', code }); persist()
  res.cookie('sid', sid, { ...opts, maxAge: 30 * 864e5 })
  res.redirect('/')
}))
app.get('/api/activities', route(async (req, res) => {
  const list = await strava(cookie(req, 'sid'), '/athlete/activities?per_page=30')
  res.json(list.map(a => ({ id: String(a.id), name: a.name, date: a.start_date_local })))
}))
app.get('/api/activities/:id', route(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'Bad id' })
  const sid = cookie(req, 'sid'), base = `/activities/${req.params.id}`
  const summary = await strava(sid, base)
  const streams = await strava(sid, `${base}/streams?keys=latlng,time,altitude,heartrate,cadence,watts,temp&key_by_type=true`)
  res.json({ summary, streams })
}))
app.post('/api/disconnect', route(async (req, res) => {
  const sid = cookie(req, 'sid')
  if (Object.hasOwn(store, sid ?? '')) {
    // Strava retires /deauthorize on June 1, 2027: switch to its token revocation endpoint before then
    await fetch(`${STRAVA_OAUTH}/deauthorize`, { method: 'POST', body: new URLSearchParams({ access_token: await access(sid) }) })
    delete store[sid]; persist()
  }
  res.clearCookie('sid', opts).json({ ok: true })
}))
app.use(express.static(new URL('../dist', import.meta.url).pathname))
app.listen(PORT, '127.0.0.1', () => console.log(`KineoFrame on 127.0.0.1:${PORT}`))
