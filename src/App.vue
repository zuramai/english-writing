<script setup lang="ts">
import { ref } from 'vue'
import Refine from './components/Refine.vue'
import Thesaurus from './components/Thesaurus.vue'
import FillInTheBlank from './components/FillInTheBlank.vue'

const active = ref('fitb')
</script>

<template>
  <div class="container px-3">
    <header>
      <h1 class="text-center text-3xl font-bold">English Grinding</h1>
      <nav class="menu">
        <ul>
          <li>
            <a href="#" @click="active = 'refine'" :class="active == 'refine' ? 'active' : ''"
              >Refine</a
            >
          </li>
          <li>
            <a href="#" @click="active = 'fitb'" :class="active == 'fitb' ? 'active' : ''"
              >Fill in the blank</a
            >
          </li>
          <li>
            <a href="#" @click="active = 'thesaurus'" :class="active == 'thesaurus' ? 'active' : ''"
              >Thesaurus</a
            >
          </li>
        </ul>
      </nav>
    </header>
    <div class="square">
      <Refine v-if="active == 'refine'"></Refine>
      <FillInTheBlank v-else-if="active == 'fitb'"></FillInTheBlank>
      <Thesaurus v-else-if="active == 'thesaurus'"></Thesaurus>
    </div>
  </div>
</template>

<style>
:root {
  --link-color: #6181ff;
}
* {
  font-family: 'Cormorant Garamond', serif;
}
body {
  background-color: #e6ebff;
}
h1 {
  margin-bottom: 0.5rem;
}
header {
  margin-bottom: 1rem;
}
#app {
  display: flex;
  justify-content: center;
  min-height: 100vh;
}
.text-center {
  text-align: center;
}
.container {
  width: clamp(768px, 80%, 1280px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.square {
  width: 100%;
  min-height: 200px;
  background-color: white;
  border-radius: 1rem;
  padding: 0.9rem;
  border: 1px solid #ddd;
  box-shadow: 0 5px 20px #7e8b958a;
}
.menu ul {
  justify-content: center;
  display: flex;
  list-style: none;
  padding-left: 0;
  gap: 2rem;
}
a {
  color: #222;
  transition: all 0.3s;
  text-decoration: none;
}
a:hover {
  color: var(--link-color);
}
a.active {
  color: var(--link-color);
  font-weight: bold;
}
.main-textarea {
  resize: none;
  border: none;
  border-radius: 0.8rem;
  width: 100%;
  height: 100%;
  font-family: 'Cormorant Garamond', serif;
  font-size: 1.2rem;
}
.main-textarea:focus {
  border: none;
  outline: none;
}
</style>
