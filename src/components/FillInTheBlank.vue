<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from './Button.vue'
import CopyButton from './CopyButton.vue'
import useLLM, { type FillInTheBlankResult } from '@/composables/llm'
import { isSubmitShortcut, modKeyLabel } from '@/composables/shortcut'

const BLANK = '________'
const EXAMPLE = 'I want _ to eat _, then sleep.'

const { generateFillInTheBlank } = useLLM()

const input = ref('')
const result = ref<FillInTheBlankResult | null>(null)
const submittedText = ref('')
const picks = ref<number[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const blankCount = computed(() => input.value.match(/_+/g)?.length ?? 0)
const canSubmit = computed(() => blankCount.value > 0 && !loading.value)

const submit = async () => {
  if (!canSubmit.value) return
  const text = input.value.replace(/_+/g, BLANK)
  loading.value = true
  error.value = null
  try {
    const res = await generateFillInTheBlank(text)
    result.value = res
    submittedText.value = text
    picks.value = res.underscores.map(() => 0)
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

// Split the submitted text around each blank so picked words can be placed live.
// Null when the model returned a different number of blanks than the text has.
const segments = computed(() => {
  const res = result.value
  if (!res) return null
  const parts = submittedText.value.split(BLANK)
  if (parts.length - 1 !== res.underscores.length) return null
  return parts.map((text, i) => ({
    text,
    word: i < res.underscores.length ? (res.underscores[i]!.options[picks.value[i]!]?.word ?? BLANK) : null,
  }))
})

const filledText = computed(() =>
  segments.value
    ? segments.value.map((s) => s.text + (s.word ?? '')).join('')
    : (result.value?.suggestedText ?? ''),
)
</script>
<template>
  <section class="flex flex-col gap-4">
    <div class="panel">
      <label for="fitb-textarea" class="sr-only">Text with blanks</label>
      <textarea
        id="fitb-textarea"
        v-model="input"
        class="main-textarea"
        rows="3"
        placeholder="I want _ to eat _, then sleep."
        @keydown="onKeydown"
      ></textarea>
      <div class="action-bar">
        <p class="text-sm text-slate-500">
          <template v-if="blankCount > 0">
            {{ blankCount }} blank{{ blankCount === 1 ? '' : 's' }} found
          </template>
          <template v-else>Type <kbd>_</kbd> wherever a word is missing</template>
        </p>
        <div class="flex items-center gap-2">
          <Button v-if="input" variant="ghost" :disabled="loading" @click="input = ''">Clear</Button>
          <Button variant="primary" :loading="loading" :disabled="!canSubmit" @click="submit">
            Suggest words
            <kbd>{{ modKeyLabel }}↵</kbd>
          </Button>
        </div>
      </div>
    </div>

    <div v-if="loading" class="flex flex-col gap-3" aria-label="Loading suggestions">
      <div v-for="n in 2" :key="n" class="skeleton space-y-3">
        <div class="skeleton-line w-1/4"></div>
        <div class="skeleton-line w-full"></div>
        <div class="skeleton-line w-2/3"></div>
      </div>
    </div>

    <div v-else-if="error" role="alert" class="alert">
      <span>{{ error }}</span>
      <Button variant="secondary" @click="submit">Try again</Button>
    </div>

    <div v-else-if="result" class="flex flex-col gap-4" aria-live="polite">
      <div class="panel">
        <div class="flex items-center justify-between gap-3">
          <h2 class="section-label">Result</h2>
          <CopyButton :text="filledText" />
        </div>
        <p class="mt-2 font-display text-2xl leading-relaxed">
          <template v-if="segments">
            <template v-for="(s, i) in segments" :key="i"
              >{{ s.text
              }}<mark v-if="s.word !== null" class="rounded bg-brand-soft px-1 font-semibold text-brand-dark">{{
                s.word
              }}</mark></template
            >
          </template>
          <template v-else>{{ result.suggestedText }}</template>
        </p>
        <p v-if="segments && result.underscores.length" class="mt-2 text-sm text-slate-500">
          Pick an option below to change the word in each blank.
        </p>
      </div>

      <div v-for="(u, i) in result.underscores" :key="i" class="panel">
        <h3 class="section-label mb-3">Blank {{ i + 1 }}</h3>
        <div
          role="radiogroup"
          :aria-label="`Options for blank ${i + 1}`"
          class="grid gap-2 sm:grid-cols-2"
        >
          <button
            v-for="(opt, j) in u.options"
            :key="j"
            type="button"
            role="radio"
            :aria-checked="picks[i] === j"
            :disabled="!segments"
            class="rounded-xl border p-3 text-left transition-colors disabled:cursor-default"
            :class="
              segments && picks[i] === j
                ? 'border-brand bg-brand-soft'
                : 'border-slate-200 enabled:hover:border-brand/60 enabled:hover:bg-slate-50'
            "
            @click="picks[i] = j"
          >
            <span class="block font-semibold">{{ opt.word }}</span>
            <span class="block text-sm text-slate-600">{{ opt.description }}</span>
          </button>
        </div>
      </div>
    </div>

    <div v-else class="panel border-dashed text-center text-sm text-slate-500">
      <p>Write a sentence and put <kbd>_</kbd> where you're unsure of the word.</p>
      <Button variant="ghost" class="mt-2" @click="input = EXAMPLE">
        Try an example
      </Button>
    </div>
  </section>
</template>
