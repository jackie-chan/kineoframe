# KineoFrame
Vue 3 + Vite. Turns a GPX activity into photo and video overlays.

Use Node.js 26 (current LTS). Supported versions are `^20.19.0 || >=22.12.0`.

    npm install
    npm run dev      # add -- --host to open it from a phone on the same Wi-Fi
    npm run build    # static site in dist/

Not included yet: Garmin sign-in and Android packaging.

## Strava
1. In Strava's API settings, set "Authorization Callback Domain" to your domain (no https://).
2. `cp env.example .env`, fill it in, then `chmod 600 .env`.
3. `npm install && npm run build && npm start`
4. The server listens on 127.0.0.1 only. Put HTTPS in front of it, e.g. Caddy:

       your-domain.example {
           reverse_proxy 127.0.0.1:3000
       }

For local development set BASE_URL=http://localhost:5173, callback domain localhost, and run `npm start` and `npm run dev` together.
Tokens are kept in tokens.json: fine for a few testers; use a database before a wider launch.
