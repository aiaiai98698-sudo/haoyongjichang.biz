<script setup lang="ts">
import { computed, ref } from 'vue';
import DefaultTheme from 'vitepress/theme';
import { useData, useRoute } from 'vitepress';
import PagefindSearch from './components/PagefindSearch.vue';
import RelatedArticles from './components/RelatedArticles.vue';

const { Layout } = DefaultTheme;
const { page, frontmatter } = useData();
const route = useRoute();
const searchOpen = ref(false);

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/');

const breadcrumbs = computed(() => {
  const clean = route.path.replace(/\/+$/, '');
  if (!clean || clean === '') return [];
  const parts = clean.split('/').filter(Boolean);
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
  const items = [{ text: '首页', link: '/' }];
  let acc = '';
  parts.forEach((p, idx) => {
    acc += `/${p}`;
    const isLast = idx === parts.length - 1;
    items.push({
      text: isLast ? (frontmatter.value.title || page.value.title || labelMap[p] || p) : (labelMap[p] || p),
      link: `${acc}/`,
    });
  });
  return items;
});
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <button
        type="button"
        class="ga-nav-search-btn"
        aria-label="打开全站搜索"
        @click="searchOpen = true"
      >
        <span>🔍</span>
        <span>搜索</span>
      </button>
    </template>

    <template #doc-before>
      <nav v-if="!isHome && breadcrumbs.length > 0" class="ga-breadcrumb-bar" aria-label="面包屑导航">
        <template v-for="(item, idx) in breadcrumbs" :key="item.link">
          <span v-if="idx > 0" aria-hidden="true">/</span>
          <a v-if="idx < breadcrumbs.length - 1" :href="item.link">{{ item.text }}</a>
          <span v-else aria-current="page">{{ item.text }}</span>
        </template>
      </nav>
    </template>

    <template #doc-after>
      <RelatedArticles v-if="!isHome" />
    </template>

    <template #layout-bottom>
      <footer class="ga-footer">
        <div class="ga-footer-inner">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
              <img
                src="/avatar.webp"
                alt="好用机场头像"
                width="36"
                height="36"
                style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1.5px solid #D66B48;"
              />
              <div class="ga-serif" style="font-size: 1.15rem; font-weight: 700;">
                好用机场｜GOOD AIRPORT
              </div>
            </div>
            <p style="font-size: 0.86rem; color: #D4CEC1; line-height: 1.65; margin: 0 0 10px;">
              定位：机场选择与数据研究所。坚持将实际付款金额、年付折算、品牌资料与独立测速证据清晰分离。
            </p>
            <p style="font-size: 0.8rem; color: #A8A398; line-height: 1.6; margin: 0;">
              <strong>商业与利益披露：</strong>本站部分推荐链接含推广参数，通过链接注册可能为本站带来佣金。商业展示顺序不代表客观性能、稳定性或安全排名。本站非任何机场官方，亦不承诺退款、隐私、安全与永久可用性。
            </p>
          </div>
          <div>
            <div class="ga-footer-title">核心专题</div>
            <div style="display: grid; gap: 6px;">
              <a href="/recommend/">机场推荐专题</a>
              <a href="/brands/">33家品牌数据库</a>
              <a href="/pricing/">套餐价格与计算器</a>
              <a href="/reviews/guangsuyun-deep-review/">光速云深度评测</a>
              <a href="/reviews/speedtest-batch-2026-08-11/">2026-08-11 测速报告</a>
            </div>
          </div>
          <div>
            <div class="ga-footer-title">技术与工具</div>
            <div style="display: grid; gap: 6px;">
              <a href="/clients/">全平台客户端知识库</a>
              <a href="/network/">网络线路与协议百科</a>
              <a href="/ai/">AI 与流媒体应用</a>
              <a href="/tools/">6大消费决策工具</a>
              <a href="/compare/">机场横向比较器</a>
            </div>
          </div>
          <div>
            <div class="ga-footer-title">风控与联系</div>
            <div style="display: grid; gap: 6px;">
              <a href="/risk/">风险预警与历史档案</a>
              <a href="/troubleshooting/">故障排查手册</a>
              <a href="/about/">关于与评测方法</a>
              <a href="/disclaimer/">免责与隐私声明</a>
              <a href="/sitemap/">HTML 网站地图</a>
              <a href="/search/">全站搜索（Pagefind）</a>
              <span style="font-size: 0.86rem; color: #D66B48;">Telegram 联系：@XXFF555333</span>
            </div>
          </div>
        </div>
        <div class="ga-footer-bottom">
          <span>© 2026 好用机场 GOOD AIRPORT（haoyongjichang.biz）· 数据驱动编辑研究站</span>
          <span>数据基准日期：2026-12-05｜商业顺序与客观评测分离原则</span>
        </div>
      </footer>

      <PagefindSearch v-if="searchOpen" :modal="true" @close="searchOpen = false" />
    </template>
  </Layout>
</template>
