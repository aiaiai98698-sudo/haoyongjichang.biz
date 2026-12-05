import { defineConfig, type HeadConfig } from 'vitepress';
import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://haoyongjichang.biz';
const SITE_TITLE = '好用机场｜GOOD AIRPORT - 机场选择与数据研究所';

function getPageUrl(relativePath: string): string {
  const norm = relativePath.replace(/\\/g, '/');
  const isDirectoryIndex = /(^|\/)index\.md$/.test(norm);
  let clean = norm
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (isDirectoryIndex && clean !== '/' && !clean.endsWith('/')) clean += '/';
  return `${SITE_URL}${clean}`;
}

function buildBreadcrumbs(relativePath: string, pageTitle: string) {
  const clean = relativePath.replace(/\\/g, '/').replace(/(^|\/)index\.md$/, '').replace(/\.md$/, '');
  const segments = clean.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    recommend: '机场推荐',
    brands: '品牌库',
    pricing: '价格套餐',
    reviews: '深度评测',
    compare: '横向比较',
    guides: '使用指南',
    clients: '客户端',
    network: '网络百科',
    ai: 'AI应用',
    risk: '风险预警',
    tools: '决策工具',
    troubleshooting: '故障排查',
    search: '全站搜索',
    reports: '工程报告',
    about: '关于与评测方法',
    disclaimer: '免责与隐私声明',
    sitemap: 'HTML 网站地图',
  };

  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: '首页',
      item: `${SITE_URL}/`,
    },
  ];

  let acc = '';
  segments.forEach((seg, idx) => {
    acc += `/${seg}`;
    const isLast = idx === segments.length - 1;
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: isLast ? (pageTitle || labelMap[seg] || seg) : (labelMap[seg] || seg),
      item: `${SITE_URL}${acc}/`,
    });
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export default defineConfig({
  lang: 'zh-CN',
  title: '好用机场｜GOOD AIRPORT',
  titleTemplate: ':title | 好用机场 GOOD AIRPORT',
  description: '好用机场（GOOD AIRPORT｜机场选择与数据研究所）汇集33家机场品牌统一数据库、套餐实际付款精算、客户端兼容性、AI流媒体状态与可追溯测速证据。',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: [
    /^http:\/\/localhost/,
    /\/pagefind\/pagefind\.js/,
  ],
  head: [
    ['link', { rel: 'icon', type: 'image/webp', href: '/avatar.webp' }],
    ['meta', { name: 'theme-color', content: '#F3F0E8' }],
    ['meta', { property: 'og:site_name', content: SITE_TITLE }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-default.svg` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ...(process.env.VITE_GSC_VERIFICATION?.trim()
      ? [['meta', { name: 'google-site-verification', content: process.env.VITE_GSC_VERIFICATION.trim() }] as HeadConfig]
      : []),
    ...(process.env.VITE_BING_VERIFICATION?.trim()
      ? [['meta', { name: 'msvalidate.01', content: process.env.VITE_BING_VERIFICATION.trim() }] as HeadConfig]
      : []),
    ...(process.env.VITE_BAIDU_VERIFICATION?.trim()
      ? [['meta', { name: 'baidu-site-verification', content: process.env.VITE_BAIDU_VERIFICATION.trim() }] as HeadConfig]
      : []),
    ...(process.env.VITE_SHENMA_VERIFICATION?.trim()
      ? [['meta', { name: 'shenma-site-verification', content: process.env.VITE_SHENMA_VERIFICATION.trim() }] as HeadConfig]
      : []),
  ],
  themeConfig: {
    logo: { src: '/avatar.webp', alt: '好用机场 GOOD AIRPORT' },
    siteTitle: '好用机场',
    nav: [
      { text: '首页', link: '/' },
      { text: '机场推荐', link: '/recommend/' },
      { text: '品牌库', link: '/brands/' },
      { text: '价格套餐', link: '/pricing/' },
      { text: '深度评测', link: '/reviews/' },
      { text: '使用指南', link: '/guides/' },
      { text: '客户端', link: '/clients/' },
      { text: '网络百科', link: '/network/' },
      { text: 'AI应用', link: '/ai/' },
      {
        text: '工具与风险',
        items: [
          { text: '决策工具中心（6大工具）', link: '/tools/' },
          { text: '机场横向比较器', link: '/compare/' },
          { text: '风险预警与历史档案', link: '/risk/' },
          { text: '故障排查手册', link: '/troubleshooting/' },
          { text: '关于与评测方法', link: '/about/' },
          { text: '免责与隐私声明', link: '/disclaimer/' },
          { text: 'HTML 网站地图', link: '/sitemap/' },
          { text: '全站搜索（Pagefind）', link: '/search/' },
        ],
      },
    ],
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    lastUpdated: {
      text: '最近核查与更新',
    },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '栏目目录',
    darkModeSwitchLabel: '主题切换',
    sidebar: {
      '/guides/': [
        {
          text: '使用指南专题',
          items: [
            { text: '使用指南总览', link: '/guides/' },
            { text: '新手选购与防踩坑指南', link: '/guides/beginner-buying-guide/' },
            { text: '订阅导入与客户端配置', link: '/guides/subscription-setup/' },
            { text: '光速云配置 ChatGPT/Claude 分流', link: '/guides/gsy-ai-split-rules/' },
            { text: '光速云自研端与第三方订阅切换边界', link: '/guides/gsy-client-vs-sub/' },
            { text: '2026 年付折算与全年总流量包陷阱', link: '/guides/annual-vs-monthly-trap/' },
            { text: '专属客户端 vs 开放 Clash 订阅选型', link: '/guides/exclusive-vs-thirdparty/' },
            { text: '校园网/移动/电信联通线路差异分析', link: '/guides/isp-route-matching/' },
            { text: '买完第一周晚高峰五步测速验证法', link: '/guides/first-week-testing/' },
            { text: '备用不过期一次包双活气囊搭建指南', link: '/guides/backup-onetime-airport/' },
          ],
        },
      ],
      '/reviews/': [
        {
          text: '深度评测与实测报告',
          items: [
            { text: '深度评测枢纽', link: '/reviews/' },
            { text: '光速云深度评测（万字级）', link: '/reviews/guangsuyun-deep-review/' },
            { text: '光速云 99 元 vs 147 元精算', link: '/reviews/gsy-99-vs-147/' },
            { text: '光速云极速版 25 元 vs 流光版 34 元', link: '/reviews/gsy-jisu-vs-liuguang/' },
            { text: '光速云新人优惠码 AMM 适用核对', link: '/reviews/gsy-coupon-amm-guide/' },
            { text: '光速云 680 元定制版沟通前置清单', link: '/reviews/gsy-custom-680/' },
            { text: '2026-08-11 16家测速批次报告', link: '/reviews/speedtest-batch-2026-08-11/' },
          ],
        },
      ],
      '/tools/': [
        {
          text: '消费决策工具与风控',
          items: [
            { text: '6大消费决策工具中心', link: '/tools/' },
            { text: '机场横向比较器', link: '/compare/' },
            { text: '套餐成本计算器', link: '/pricing/' },
            { text: '风险预警与历史档案', link: '/risk/' },
            { text: '故障排查手册', link: '/troubleshooting/' },
          ],
        },
      ],
      '/compare/': [
        {
          text: '消费决策工具与风控',
          items: [
            { text: '6大消费决策工具中心', link: '/tools/' },
            { text: '机场横向比较器', link: '/compare/' },
            { text: '光速云 vs 暮光加速对比', link: '/compare/gsy-vs-muguang/' },
            { text: '光速云 vs 星岛梦对比', link: '/compare/gsy-vs-xingdaomeng/' },
            { text: '套餐成本计算器', link: '/pricing/' },
            { text: '风险预警与历史档案', link: '/risk/' },
          ],
        },
      ],
      '/risk/': [
        {
          text: '风险与历史数据库',
          items: [
            { text: '风险预警与历史档案', link: '/risk/' },
            { text: '怀疑跑路与失联应急取证迁移指南', link: '/risk/airport-exit-signals/' },
            { text: '故障排查手册', link: '/troubleshooting/' },
            { text: '工程与审计报告索引', link: '/reports/' },
            { text: '资料审计与差异报告', link: '/reports/data-audit-and-diff' },
          ],
        },
      ],
    },
  },
  transformHead({ pageData }) {
    const head: HeadConfig[] = [];
    const canonical = getPageUrl(pageData.relativePath);
    const title = pageData.frontmatter?.title || pageData.title || SITE_TITLE;
    const description =
      pageData.frontmatter?.description ||
      pageData.description ||
      '好用机场（GOOD AIRPORT）中文机场选择与数据研究所。';

    head.push(['link', { rel: 'canonical', href: canonical }]);
    head.push(['meta', { property: 'og:url', content: canonical }]);
    head.push(['meta', { property: 'og:title', content: title }]);
    head.push(['meta', { property: 'og:description', content: description }]);
    head.push(['meta', { property: 'og:type', content: pageData.relativePath === 'index.md' ? 'website' : 'article' }]);

    const schemas: Record<string, unknown>[] = [];

    if (pageData.relativePath === 'index.md') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: '好用机场 GOOD AIRPORT',
        alternateName: '机场选择与数据研究所',
        url: SITE_URL,
        logo: `${SITE_URL}/avatar.webp`,
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: '好用机场｜GOOD AIRPORT',
        url: SITE_URL,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      });
    } else {
      schemas.push(buildBreadcrumbs(pageData.relativePath, title));
    }

    const schemaType = pageData.frontmatter?.schemaType;
    if (schemaType === 'Article' || /^brands\/[^/]+\/index\.md$/.test(pageData.relativePath) || /^reviews\//.test(pageData.relativePath)) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        mainEntityOfPage: canonical,
        datePublished: pageData.frontmatter?.publishedAt || '2026-12-02',
        dateModified: pageData.frontmatter?.updatedAt || '2026-12-05',
        author: {
          '@type': 'Organization',
          name: '好用机场 GOOD AIRPORT 编辑研究组',
        },
        publisher: {
          '@type': 'Organization',
          name: '好用机场 GOOD AIRPORT',
        },
      });
    }

    if (schemaType === 'SoftwareApplication' || /^clients\/[^/]+\/index\.md$/.test(pageData.relativePath)) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: pageData.frontmatter?.clientName || title,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: pageData.frontmatter?.operatingSystems || 'Windows, macOS, Android, iOS, Linux',
        url: canonical,
      });
    }

    if (schemaType === 'ItemList' || pageData.relativePath === 'brands/index.md' || pageData.relativePath === 'recommend/index.md') {
      try {
        const brandsPath = path.resolve(process.cwd(), 'docs/data/brands.json');
        if (fs.existsSync(brandsPath)) {
          const brands = JSON.parse(fs.readFileSync(brandsPath, 'utf8'));
          const list = pageData.relativePath === 'recommend/index.md'
            ? brands.filter((b: any) => b.commercialOrder !== null).sort((a: any, b: any) => a.commercialOrder - b.commercialOrder)
            : brands;
          schemas.push({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: title,
            numberOfItems: list.length,
            itemListElement: list.map((b: any, idx: number) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: b.name,
              url: `${SITE_URL}/brands/${b.slug}/`,
            })),
          });
        }
      } catch {
        // Ignore if brands.json not built yet
      }
    }

    if (Array.isArray(pageData.frontmatter?.faq) && pageData.frontmatter.faq.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: pageData.frontmatter.faq.map((item: { q: string; a: string }) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }

    for (const s of schemas) {
      head.push(['script', { type: 'application/ld+json' }, JSON.stringify(s)]);
    }

    return head;
  },
});
