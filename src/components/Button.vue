<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost'
    loading?: boolean
    disabled?: boolean
  }>(),
  { variant: 'secondary', loading: false, disabled: false },
)
</script>
<template>
  <button
    type="button"
    class="btn"
    :class="`btn-${variant}`"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <svg v-if="loading" class="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" opacity="0.25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>
    <slot />
  </button>
</template>
<style>
@reference "../main.css";
.btn {
  @apply inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50;
}
.btn-primary {
  @apply bg-brand text-white enabled:hover:bg-brand-dark;
}
.btn-secondary {
  @apply border border-slate-300 bg-white text-slate-700 enabled:hover:bg-slate-50;
}
.btn-ghost {
  @apply px-2 py-1 text-slate-600 enabled:hover:bg-slate-100 enabled:hover:text-slate-900;
}
</style>
