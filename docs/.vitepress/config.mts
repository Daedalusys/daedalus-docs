import { defineConfig } from 'vitepress'

// Site configuration for the Daedalus documentation site.
//
// The site has two reader layers (trial / developer) plus a reference layer.
// Numbers and version strings are never typed here or in the pages; they come
// from `scripts/generate-facts.mjs` through the components in `.vitepress/components`.

const guideSidebar = [
  {
    text: '试用层',
    items: [
      { text: '快速开始', link: '/guide/quickstart' },
      { text: '能做什么', link: '/guide/capabilities' },
      { text: '安全与信任', link: '/guide/security' },
      { text: '状态与版本', link: '/guide/status' },
      { text: '跨机 5 分钟 demo', link: '/guide/fleet-demo' },
      { text: '常见问题', link: '/guide/faq' }
    ]
  }
]

const devSidebar = [
  {
    text: '开发者层',
    items: [
      { text: '架构总览', link: '/dev/architecture' },
      { text: 'SDK', link: '/dev/sdk' },
      { text: '插件参考', link: '/dev/plugins' },
      { text: '写一个新能力插件', link: '/dev/plugin-development' },
      { text: '跨机控制面', link: '/dev/fleet' },
      { text: '贡献', link: '/dev/contributing' }
    ]
  }
]

const referenceSidebar = [
  {
    text: '参考层',
    items: [
      { text: '维护表', link: '/reference/maintenance' },
      { text: '证据索引', link: '/reference/evidence' }
    ]
  }
]

export default defineConfig({
  title: 'Daedalus 文档',
  description:
    'Daedalus 是一套面向 Linux 主机的受控运维底座:能力插件、策略网关、事务通道与哈希链审计。本站分试用层与开发者层两层入口。',
  lang: 'zh-CN',
  base: '/daedalus-docs/',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/daedalus-docs/favicon.svg' }]
  ],
  themeConfig: {
    logo: '/favicon.svg',
    search: {
      provider: 'local',
      options: {
        locales: {
          zh: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                noResultsText: '没有找到结果',
                resetButtonTitle: '清除查询条件',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
              }
            }
          }
        }
      }
    },
    nav: [
      { text: '试用', items: guideSidebar[0].items },
      { text: '开发', items: devSidebar[0].items },
      { text: '参考', items: referenceSidebar[0].items }
    ],
    sidebar: {
      '/guide/': guideSidebar,
      '/dev/': devSidebar,
      '/reference/': referenceSidebar
    },
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    lastUpdatedText: '最后更新于',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    langMenuLabel: '切换语言',
    externalLinkIcon: true,
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Daedalusys/daedalus-core' }
    ],
    footer: {
      message: '内容以四仓 release 为准,数字由 CI 在构建时现拉。',
      copyright: 'Daedalus 文档站,MIT License'
    }
  }
})
