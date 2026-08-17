<script setup lang="ts">
import { computed, ref, type Ref } from 'vue'
import Button from './Button.vue'

const input = ref('')
const updateInput = (e: InputEvent) => {
  input.value = input.value
    .split('')
    .map((i) => {
      if (i == '_') {
        return '________'
      }
      return i
    })
    .join('')
}
interface Result {
  originalText: string
  suggestedText: string
  underscores: {
    wordPosition: number
    options: {
      word: string
      description: string
    }[]
  }[]
}
const result: Ref<Result | null> = ref(null)
</script>
<template>
  <div class="box-content h-full" v-if="result != null">
    <textarea
      contenteditable="true"
      class="main-textarea grow"
      placeholder="I want _______ to do"
      name="fill"
      id="fitb-textarea"
      @input="updateInput"
      :value="input"
    ></textarea>
    <div class="flex justify-end">
      <Button type="primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
          <!-- Icon from Google Material Icons by Material Design Authors - https://github.com/material-icons/material-icons/blob/master/LICENSE -->
          <path fill="currentColor" d="M2.01 21L23 12L2.01 3L2 10l15 2l-15 2z" />
        </svg>
      </Button>
    </div>
  </div>
  <div class="box-content h-full" v-else>
    <div class="text-3xl pb-4">
      Lorem ipsum dolor <span class="highlight">sit</span> amet, consectetur amit
    </div>
    <hr class="pb-3" />
    <p>More options:</p>
    <ol class="list-decimal pl-5">
      <li><span class="font-bold">Test.</span> More decisive, beautiful.</li>
      <li><span class="font-bold">Test.</span> More decisive, beautiful.</li>
    </ol>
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
