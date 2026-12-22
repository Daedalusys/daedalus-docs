<script setup lang="ts">
// Inline fact counter.
//
// Pages use this instead of typing a number: the value is read from the
// generated facts file, so a release that changes the count updates the prose
// without anyone editing the sentence.
import { computed } from 'vue'
import { facts } from '../lib/facts'

const props = defineProps<{
  /** Which generated collection to count. */
  kind: 'caps' | 'sdkPackages' | 'evidence'
}>()

const count = computed(() => facts[props.kind].length)
</script>

<template>
  <strong class="fact-count">{{ count }}</strong>
</template>

<style scoped>
.fact-count {
  white-space: nowrap;
}
</style>
