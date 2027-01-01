<script setup>
import { ref, onMounted } from 'vue'
import { S, restart } from '../store.js'
import { api, toActivity } from '../strava.js'

const list = ref(null)
const current = ref('')

async function refresh() {
  try { list.value = await api('/api/activities') }
  catch (e) { list.value = null; if (e.status !== 401) S.msg = e.message }
}
async function pick(id) {
  try {
    S.act = toActivity(await api('/api/activities/' + id))
    current.value = id; S.msg = 'Loaded from Strava'; restart()
  } catch (e) { S.msg = e.message }
}
async function disconnect() {
  try { await api('/api/disconnect', { method: 'POST' }); list.value = null; current.value = '' }
  catch (e) { S.msg = e.message }
}
onMounted(refresh)
</script>

<template>
  <h2>Strava</h2>
  <div class="row">
    <!-- Replace with Strava's official button image before launch -->
    <!-- <a v-if="!list" href="/auth/start">Connect with Strava</a> -->
    <a v-if="!list" href="/auth/start"><img src="/btn_strava_connect_with_orange.png" alt="Connect with Strava"></a>
    <template v-else>
      <select aria-label="Strava activity" :value="current" @change="pick($event.target.value)">
        <option value="" disabled>Choose an activity</option>
        <option v-for="a in list" :key="a.id" :value="a.id">{{ a.date.slice(0, 10) }} · {{ a.name }}</option>
      </select>
      <button @click="disconnect">Disconnect</button>
      <a v-if="current" :href="'https://www.strava.com/activities/' + current" target="_blank" rel="noopener">View on Strava</a>
    </template>
  </div>
  <!-- <p>Powered by Strava</p> -->
</template>
