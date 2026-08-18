<script setup lang="ts">
import { ref, type Ref } from 'vue'
import Button from './Button.vue'
import useLLM, { type FillInTheBlankResult } from '@/composables/llm'

const input = ref('')
const updateInput = (e: InputEvent) => {
  const value = (e.target as HTMLTextAreaElement).value
  input.value = value
    .split(' ')
    .map((i) => {
      if (i == '_') {
        return '________'
      }
      return i
    })
    .join(' ')
}

const { generateFillInTheBlank } = useLLM()

const result: Ref<FillInTheBlankResult | null> = ref(null)
const loading = ref(false)
const error = ref<string | null>(null)

const submit = async () => {
  if (!input.value || loading.value) return
  loading.value = true
  error.value = null
  try {
    result.value = await generateFillInTheBlank(input.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="box-content h-full">
    <textarea
      class="main-textarea grow"
      placeholder="I want _______ to do"
      name="fill"
      id="fitb-textarea"
      @input="updateInput"
      :value="input"
    ></textarea>
    <div class="flex justify-end">
      <Button type="primary" :disabled="loading" @click="submit">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
          <!-- Icon from Google Material Icons by Material Design Authors - https://github.com/material-icons/material-icons/blob/master/LICENSE -->
          <path fill="currentColor" d="M2.01 21L23 12L2.01 3L2 10l15 2l-15 2z" />
        </svg>
      </Button>
    </div>
    <p v-if="loading" class="py-2 text-gray-500">Thinking...</p>
    <p v-else-if="error" class="py-2 text-red-500">{{ error }}</p>
    <div v-else-if="result != null" class="mt-3 border-t pt-3">
      <p class="font-bold">Suggested text</p>
      <p class="pb-3">{{ result.suggestedText }}</p>
      <p class="pb-3">Options:</p>
      <ol class="list-decimal space-y-2 pl-5">
        <li v-for="u in result.underscores" :key="u.wordPosition">
          <template v-for="opt in u.options" :key="opt.word">
            <span class="font-bold">{{ opt.word }}</span>
            <span class="text-gray-600"> — {{ opt.description }}</span>
            <br />
          </template>
        </li>
      </ol>
    </div>
  </div>
</template>
<style>
@reference "tailwindcss";
[placeholder]:empty::before {
  content: attr(placeholder);
  color: #555;
}
[placeholder]:empty:focus::before {
  content: '';
}
.box-content {
  display: flex;
  flex-direction: column;
}
.highlight {
  @apply text-violet-500 font-bold underline;
}
</style>
