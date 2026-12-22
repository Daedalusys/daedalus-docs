<script setup lang="ts">
// Version matrix: the latest published release of each Daedalus repository.
import { computed } from 'vue'
import { facts, REPOSITORY_ORDER, REPO_BROWSER_BASE } from '../lib/facts'

const rows = computed(() =>
  REPOSITORY_ORDER.map((repository) => ({
    repository,
    release: facts.releases[repository]
  }))
)

/** Format an ISO timestamp as a plain date in the release timezone. */
function publishedDate(value: string | null): string {
  if (!value) return '—'
  return value.slice(0, 10)
}
</script>

<template>
  <div class="version-matrix">
    <table>
      <thead>
        <tr>
          <th>仓库</th>
          <th>最新 release</th>
          <th>发布时间</th>
          <th>发布资产</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.repository">
          <td>
            <a :href="`${REPO_BROWSER_BASE}/${row.repository}`" target="_blank" rel="noreferrer">
              <code>{{ row.repository }}</code>
            </a>
          </td>
          <td>
            <a :href="row.release.url" target="_blank" rel="noreferrer">
              <code>{{ row.release.tag }}</code>
            </a>
          </td>
          <td>{{ publishedDate(row.release.publishedAt) }}</td>
          <td class="assets">
            <code v-for="asset in row.release.assets" :key="asset">{{ asset }}</code>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="version-matrix__note">
      上表由 CI 在每次构建时从各仓 <code>releases/latest</code> 现拉,不在文档里手写。
    </p>
  </div>
</template>

<style scoped>
table {
  display: table;
  width: 100%;
}

th,
td {
  vertical-align: top;
  text-align: left;
}

.assets code {
  display: inline-block;
  margin: 0 0.35rem 0.35rem 0;
  font-size: 0.8em;
}

.version-matrix__note {
  font-size: 0.9em;
  color: var(--vp-c-text-2);
}
</style>
