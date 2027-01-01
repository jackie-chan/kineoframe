<script setup>
import { ref, computed } from 'vue'
const props = defineProps({ label: String, options: Array, modelValue: String, look: { type: Function, default: () => ({}) } })
const emit = defineEmits(['update:modelValue'])
const open = ref(false)
const current = computed(() => props.options.find(o => o[0] === props.modelValue))
function pick(v) { emit('update:modelValue', v); open.value = false }
function leave(e) { if (!e.currentTarget.contains(e.relatedTarget)) open.value = false }
</script>

<template>
  <div class="dd" @focusout="leave" @keydown.esc="open = false">
    <span>{{ label }}</span>
    <button class="opt" :aria-expanded="open" @click="open = !open; $event.currentTarget.focus()">
      <b :style="look(modelValue)">{{ current?.[1] }}</b> ▾
    </button>
    <div v-if="open" class="list">
      <button v-for="[value, name] in options" :key="value" class="opt" :aria-current="value === modelValue" @click="pick(value)">
        <b :style="look(value)">{{ name }}</b>
      </button>
    </div>
  </div>
</template>
