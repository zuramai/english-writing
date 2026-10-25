<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import Button from './Button.vue'

const props = defineProps<{ text: string }>()

const status = ref<'idle' | 'copied' | 'failed'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.text)
    status.value = 'copied'
  } catch {
    status.value = 'failed'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (status.value = 'idle'), 1500)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <Button variant="ghost" @click="copy">
    <span aria-live="polite">{{
      status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy'
    }}</span>
  </Button>
</template>
