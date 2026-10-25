<script setup lang="ts">
import { computed, ref } from 'vue'
import VueMultiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import Button from './Button.vue'
import CopyButton from './CopyButton.vue'
import useLLM, { type RefineResult } from '@/composables/llm'
import { isSubmitShortcut, modKeyLabel } from '@/composables/shortcut'
import textStyles from '@/data/text-style.json'

interface TextStyle {
  name: string
  description: string
}

const styles = textStyles.categories as TextStyle[]
const EXAMPLE = 'i cant come tomorrow sorry'

const { refine } = useLLM()

const input = ref('')
const style = ref<TextStyle | null>(null)
const result = ref<RefineResult | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const canSubmit = computed(() => !!input.value.trim() && !!style.value && !loading.value)
const hint = computed(() => {
  if (!input.value.trim()) return 'Write some text to refine'
  if (!style.value) return 'Choose a style'
  return `${input.value.trim().split(/\s+/).length} words`
})

const submit = async () => {
  if (!canSubmit.value || !style.value) return
  loading.value = true
  error.value = null
  try {
    result.value = await refine(input.value, style.value.name, style.value.description)
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    loading.value = false
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (!isSubmitShortcut(e)) return
  e.preventDefault()
  submit()
}
</script>
<template>
  <section class="flex flex-col gap-4">
    <div class="panel">
      <label for="refine-textarea" class="sr-only">Text to refine</label>
      <textarea
        id="refine-textarea"
        v-model="input"
        class="main-textarea"
        rows="4"
        placeholder="Write the text you want to refine…"
        @keydown="onKeydown"
      ></textarea>

      <div class="action-bar">
        <div class="w-full min-w-0 sm:w-auto sm:flex-1">
          <VueMultiselect
            v-model="style"
            :options="styles"
            label="name"
            track-by="name"
            placeholder="Choose a style"
            :multiple="false"
            :searchable="true"
            :show-labels="false"
            :close-on-select="true"
            :allow-empty="true"
          >
            <template #option="{ option }">
              <span class="font-semibold">{{ option.name }}</span>
              <span class="block text-sm opacity-80">{{ option.description }}</span>
            </template>
            <template #singleLabel="{ option }">{{ option.name }}</template>
          </VueMultiselect>
        </div>
        <div class="flex w-full items-center justify-between gap-2 sm:w-auto">
          <span class="text-sm text-slate-500 sm:hidden">{{ hint }}</span>
          <div class="flex items-center gap-2">
            <Button v-if="input" variant="ghost" :disabled="loading" @click="input = ''">Clear</Button>
            <Button variant="primary" :loading="loading" :disabled="!canSubmit" @click="submit">
              Refine
              <kbd>{{ modKeyLabel }}↵</kbd>
            </Button>
          </div>
        </div>
      </div>
      <p class="mt-2 hidden text-sm text-slate-500 sm:block">
        <template v-if="style">{{ style.description }}</template>
        <template v-else>{{ hint }}</template>
      </p>
    </div>

    <div v-if="loading" class="flex flex-col gap-3" aria-label="Loading rewrites">
      <div v-for="n in 3" :key="n" class="skeleton space-y-3">
        <div class="skeleton-line w-1/5"></div>
        <div class="skeleton-line w-full"></div>
        <div class="skeleton-line w-3/4"></div>
      </div>
    </div>

    <div v-else-if="error" role="alert" class="alert">
      <span>{{ error }}</span>
      <Button variant="secondary" @click="submit">Try again</Button>
    </div>

    <ol v-else-if="result" class="flex flex-col gap-3" aria-live="polite">
      <li v-for="(opt, i) in result.options" :key="i" class="panel">
        <div class="flex items-center justify-between gap-3">
          <span class="section-label">Option {{ i + 1 }}</span>
          <div class="flex items-center gap-1">
            <Button variant="ghost" title="Replace your text with this option" @click="input = opt.text">
              Use
            </Button>
            <CopyButton :text="opt.text" />
          </div>
        </div>
        <p class="mt-2 font-display text-xl leading-relaxed">{{ opt.text }}</p>
        <p class="mt-2 text-sm text-slate-600">{{ opt.explanation }}</p>
      </li>
    </ol>

    <div v-else class="panel border-dashed text-center text-sm text-slate-500">
      <p>Paste a message, pick a style, and get 3–5 rewrites to choose from.</p>
      <Button variant="ghost" class="mt-2" @click="input = EXAMPLE">
        Try an example
      </Button>
    </div>
  </section>
</template>
