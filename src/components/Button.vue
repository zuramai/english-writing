<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps(['type'])
const classes = computed(() => {
  return `btn btn-${props.type}`
})
</script>
<template>
  <button :class="classes"><slot /></button>
</template>
<style>
.btn {
  padding: 0.5rem;
  border-radius: 0.3rem;
  border: 1px solid #ccc;
}
</style>
