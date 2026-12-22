<script setup lang="ts">
// Architecture diagram.
//
// The diagram lives in the daedalus-core repository; the site links to the copy
// that belongs to the release the facts were read from, so the picture cannot
// drift away from the documented shape.
import { computed } from 'vue'
import { facts } from '../lib/facts'

const diagramUrl = computed(
  () =>
    `https://raw.githubusercontent.com/${facts.owner}/daedalus-core/${facts.releases['daedalus-core'].tag}/docs/architecture.svg`
)

const sourceUrl = computed(
  () =>
    `https://github.com/${facts.owner}/daedalus-core/blob/${facts.releases['daedalus-core'].tag}/docs/architecture.svg`
)
</script>

<template>
  <figure class="architecture-diagram">
    <img :src="diagramUrl" alt="Daedalus 三面架构与三条安全边界" />
    <figcaption>
      图取自 daedalus-core 仓库的 release tag
      <a :href="sourceUrl" target="_blank" rel="noreferrer"><code>docs/architecture.svg</code></a>
      。
    </figcaption>
  </figure>
</template>

<style scoped>
.architecture-diagram {
  margin: 1.5rem 0;
}

.architecture-diagram img {
  width: 100%;
  background: #fff;
  border-radius: 8px;
  padding: 0.5rem;
}

figcaption {
  font-size: 0.9em;
  color: var(--vp-c-text-2);
  text-align: center;
}
</style>
