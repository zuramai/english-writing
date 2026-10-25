<script setup lang="ts">
import { ref, type Ref } from 'vue'
import VueMultiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import Button from './Button.vue'
import useLLM, { type RefineResult } from '@/composables/llm'
import textStyles from '@/data/text-style.json'

interface TextStyle {
  name: string
  description: string
}

const styles = textStyles.categories as TextStyle[]

const input = ref('')
const style = ref<TextStyle | null>(null)

const { refine } = useLLM()

const result: Ref<RefineResult | null> = ref(null)
const loading = ref(false)
const error = ref<string | null>(null)

const submit = async () => {
  if (!input.value || !style.value || loading.value) return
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
</script>
<template>
  <div class="flex h-full flex-col gap-3">
    <textarea
      v-model="input"
      class="main-textarea grow"
      placeholder="Write the text you want to refine..."
      name="refine"
      id="refine-textarea"
    ></textarea>

    <hr class="text-gray-300" />

    <div class="flex gap-2">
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
          <span class="font-bold">{{ option.name }}</span>
          <span class="text-gray-600"> — {{ option.description }}</span>
        </template>
        <template #singleLabel="{ option }">{{ option.name }}</template>
      </VueMultiselect>

      <div class="flex justify-end">
        <Button type="primary" :disabled="loading || !style" @click="submit">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
            <path fill="currentColor" d="M2.01 21L23 12L2.01 3L2 10l15 2l-15 2z" />
          </svg>
        </Button>
      </div>
    </div>

    <p v-if="loading" class="py-2 text-gray-500">Refining...</p>
    <p v-else-if="error" class="py-2 text-red-500">{{ error }}</p>
    <ol v-else-if="result != null" class="mt-3 list-decimal space-y-3 border-t pl-5 pt-3">
      <li v-for="(opt, i) in result.options" :key="i">
        <p class="pb-1">{{ opt.text }}</p>
        <p class="text-gray-600">{{ opt.explanation }}</p>
      </li>
    </ol>
  </div>
</template>
