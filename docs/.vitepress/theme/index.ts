// Custom theme entry.
//
// It extends the default theme and registers the components that render the
// generated facts. The components live in `.vitepress/components`; VitePress
// does not auto-register that directory, so they are registered here.

import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'

import ArchitectureDiagram from '../components/ArchitectureDiagram.vue'
import CapabilityTable from '../components/CapabilityTable.vue'
import EvidenceIndex from '../components/EvidenceIndex.vue'
import FactCount from '../components/FactCount.vue'
import PackageTable from '../components/PackageTable.vue'
import PinsTable from '../components/PinsTable.vue'
import VersionMatrix from '../components/VersionMatrix.vue'

import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ArchitectureDiagram', ArchitectureDiagram)
    app.component('CapabilityTable', CapabilityTable)
    app.component('EvidenceIndex', EvidenceIndex)
    app.component('FactCount', FactCount)
    app.component('PackageTable', PackageTable)
    app.component('PinsTable', PinsTable)
    app.component('VersionMatrix', VersionMatrix)
  }
} satisfies Theme
