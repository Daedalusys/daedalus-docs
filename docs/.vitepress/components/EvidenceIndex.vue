<script setup lang="ts">
// Evidence index: the `EVIDENCE*.md` files under `tests/` in the latest
// daedalus-core release. Paths link back to GitHub.
import { computed } from 'vue'
import { facts, REPO_BROWSER_BASE } from '../lib/facts'

const evidence = computed(() => facts.evidence)

/** URL of an evidence file inside the daedalus-core repository. */
function evidenceUrl(path: string): string {
  return `${REPO_BROWSER_BASE}/daedalus-core/blob/${facts.releases['daedalus-core'].tag}/${path}`
}
</script>

<template>
  <div class="evidence-index">
    <p class="evidence-index__count">
      最新发布包含 <strong>{{ evidence.length }}</strong> 份证据文件。
    </p>
    <ul class="evidence-index__list">
      <li v-for="path in evidence" :key="path">
        <a :href="evidenceUrl(path)" target="_blank" rel="noreferrer"><code>{{ path }}</code></a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.evidence-index__count {
  margin: 0 0 1rem;
}

.evidence-index__list {
  columns: 1;
  list-style: none;
  padding-left: 0;
}

.evidence-index__list li {
  margin-bottom: 0.3rem;
  font-size: 0.9em;
}
</style>
