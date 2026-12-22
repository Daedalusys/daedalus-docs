<script setup lang="ts">
// Cross-repository pin table.
//
// The pinned versions live in the daedalus-core release file
// `files/scripts/cross-repo-pins.env`; they are read at build time so the page
// never types a version string by hand.
import { computed } from 'vue'
import { facts } from '../lib/facts'

const rows = computed(() => [
  { key: 'SDK_VERSION', repository: 'daedalus-sdk', value: facts.pins.SDK_VERSION },
  { key: 'PLUGINS_VERSION', repository: 'daedalus-plugins', value: facts.pins.PLUGINS_VERSION }
])
</script>

<template>
  <div class="pins-table">
    <table>
      <thead>
        <tr>
          <th>钉的边</th>
          <th>对端仓库</th>
          <th>钉住的版本</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <td><code>{{ row.key }}</code></td>
          <td><code>{{ row.repository }}</code></td>
          <td><code>{{ row.value }}</code></td>
        </tr>
      </tbody>
    </table>
    <p class="pins-table__note">
      取自 daedalus-core release 的 <code>files/scripts/cross-repo-pins.env</code>。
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

.pins-table__note {
  font-size: 0.9em;
  color: var(--vp-c-text-2);
}
</style>
