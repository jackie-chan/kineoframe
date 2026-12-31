<script setup>
import { ref } from 'vue'
import PreviewCanvas from './components/PreviewCanvas.vue'
import ControlPanel from './components/ControlPanel.vue'
const preview = ref()
</script>

<template>
  <main>
    <ControlPanel @image="preview.saveImage()" @video="preview.saveVideo()" />
    <PreviewCanvas ref="preview" />
  </main>
</template>
