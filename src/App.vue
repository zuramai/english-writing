<script setup lang="ts">
import { ref, watch } from 'vue'
import Refine from './components/Refine.vue'
import FillInTheBlank from './components/FillInTheBlank.vue'

type TabId = 'fitb' | 'refine' | 'thesaurus'

const tabs: { id: TabId; label: string; description: string; disabled?: boolean }[] = [
  {
    id: 'fitb',
    label: 'Fill in the blank',
    description: 'Mark missing words with an underscore and get suggestions for each gap.',
  },
  {
    id: 'refine',
    label: 'Refine',
    description: 'Rewrite your text in the style you need while keeping its meaning.',
  },
  { id: 'thesaurus', label: 'Thesaurus', description: '', disabled: true },
]

const STORAGE_KEY = 'english-grinding:tab'
const stored = localStorage.getItem(STORAGE_KEY)
const active = ref<TabId>(
  tabs.find((t) => t.id === stored && !t.disabled)?.id ?? 'fitb',
)
watch(active, (id) => localStorage.setItem(STORAGE_KEY, id))
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:py-12">
    <header class="flex flex-col items-center gap-4 text-center">
      <h1 class="font-display text-4xl font-bold sm:text-5xl">English Grinding</h1>
      <nav aria-label="Tools" class="w-full overflow-x-auto">
        <ul class="mx-auto flex w-max gap-1 rounded-xl bg-white/70 p-1 shadow-sm">
          <li v-for="tab in tabs" :key="tab.id">
            <button
              type="button"
              class="rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
              :class="
                active === tab.id
                  ? 'bg-brand text-white shadow'
                  : 'text-slate-600 enabled:hover:bg-white enabled:hover:text-slate-900'
              "
              :aria-current="active === tab.id ? 'page' : undefined"
              :disabled="tab.disabled"
              @click="active = tab.id"
            >
              {{ tab.label }}
              <span v-if="tab.disabled" class="ml-1 text-xs">(soon)</span>
            </button>
          </li>
        </ul>
      </nav>
      <p class="text-sm text-slate-600">{{ tabs.find((t) => t.id === active)?.description }}</p>
    </header>

    <main>
      <KeepAlive>
        <FillInTheBlank v-if="active === 'fitb'" />
        <Refine v-else-if="active === 'refine'" />
      </KeepAlive>
    </main>
  </div>
</template>
