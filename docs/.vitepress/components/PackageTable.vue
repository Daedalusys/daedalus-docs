<script setup lang="ts">
// SDK package index: top-level directories holding Go files in the latest
// daedalus-sdk release. The number comes from the generated facts.
import { computed } from 'vue'
import { facts } from '../lib/facts'

const packages = computed(() => facts.sdkPackages)
</script>

<template>
  <div class="package-table">
    <p class="package-table__count">
      最新发布共有 <strong>{{ packages.length }}</strong> 个顶级 Go 包。
    </p>
    <ul class="package-table__list">
      <li v-for="pkg in packages" :key="pkg.name">
        <code>{{ pkg.name }}</code>
        <span class="package-table__files">({{ pkg.files }} 个 .go 文件)</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.package-table__count {
  margin: 0 0 1rem;
}

.package-table__list {
  columns: 2;
  column-gap: 2rem;
  list-style: none;
  padding-left: 0;
}

.package-table__list li {
  break-inside: avoid;
  margin-bottom: 0.35rem;
}

.package-table__files {
  color: var(--vp-c-text-2);
  font-size: 0.85em;
}
</style>
