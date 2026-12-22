<script setup lang="ts">
// Capability table: the plugin manifests of the latest daedalus-plugins release.
// Counts and tool lists are read from the generated facts, never typed by hand.
import { computed } from 'vue'
import { facts } from '../lib/facts'

const capabilities = computed(() => facts.caps)

/** Render a permission group as a single readable cell. */
function permissionsText(capability: (typeof facts.caps)[number]): string {
  const groups = [
    ['读', capability.permissions.read],
    ['写', capability.permissions.write],
    ['执行', capability.permissions.run]
  ] as const
  const parts = groups
    .filter(([, paths]) => paths.length > 0)
    .map(([label, paths]) => `${label}:${paths.join('、')}`)
  return parts.length > 0 ? parts.join('；') : '无声明'
}

/** Resource kinds a manifest declares, if any. */
function resourcesText(capability: (typeof facts.caps)[number]): string {
  const kinds = new Set(
    capability.resources
      .map((resource) => String((resource as { kind?: unknown }).kind ?? ''))
      .filter((kind) => kind.length > 0)
  )
  return kinds.size > 0 ? [...kinds].join('、') : '未声明'
}
</script>

<template>
  <div class="capability-table">
    <p class="capability-table__count">
      最新发布共包含 <strong>{{ capabilities.length }}</strong> 个能力插件,每个插件是一个 MCP stdio 服务器。
    </p>
    <table>
      <thead>
        <tr>
          <th>插件 id</th>
          <th>显示名</th>
          <th>工具</th>
          <th>权限声明</th>
          <th>资源 kind</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="capability in capabilities" :key="capability.id">
          <td><code>{{ capability.id }}</code></td>
          <td>{{ capability.name }}</td>
          <td>
            <code v-for="tool in capability.tools" :key="tool" class="tool">{{ tool }}</code>
          </td>
          <td class="permissions">{{ permissionsText(capability) }}</td>
          <td>{{ resourcesText(capability) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.capability-table__count {
  margin: 0 0 1rem;
}

table {
  display: table;
  width: 100%;
}

th,
td {
  vertical-align: top;
  text-align: left;
}

.tool {
  display: inline-block;
  margin: 0 0.35rem 0.35rem 0;
  font-size: 0.85em;
}

.permissions {
  font-size: 0.9em;
}
</style>
