<script setup lang="ts">
import { computed } from 'vue';
import brandsData from '../../../data/brands.json';
import PackageTable from './PackageTable.vue';
import PackageCostCalculator from './PackageCostCalculator.vue';

const commercialBrands = computed(() =>
  (brandsData as any[])
    .filter((b) => b.commercialOrder !== null)
    .sort((a, b) => a.commercialOrder - b.commercialOrder)
);
</script>

<template>
  <div class="ga-home-wrap">
    <!-- Editorial Hero -->
    <section class="ga-card" style="padding: 32px 28px; margin-bottom: 24px; border-top: 4px solid var(--ga-ink);">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 24px;">
        <div style="max-width: 760px;">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
            <span class="ga-badge ga-badge--primary">GOOD CHOICE EDITORIAL</span>
            <span class="ga-badge ga-badge--sage">机场选择与数据研究所</span>
            <span class="ga-badge ga-badge--unknown ga-mono">数据基准：2026-12-05</span>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 14px;">
            <img
              src="/avatar.webp"
              alt="好用机场 GOOD AIRPORT 头像"
              width="56"
              height="56"
              style="width: 56px; height: 56px; border-radius: 50%; object-fit: cover; border: 2px solid var(--ga-ink); flex-shrink: 0;"
            />
            <h1 class="ga-serif" style="font-size: clamp(1.9rem, 3.4vw, 2.75rem); line-height: 1.22; margin: 0; color: var(--ga-ink); border: none; padding: 0;">
              好用机场｜GOOD AIRPORT
            </h1>
          </div>
          <p style="font-size: 1.18rem; font-weight: 600; color: var(--ga-ink); line-height: 1.55; margin: 0 0 12px;">
            「好不好用，不只看宣传。看套餐、看线路、看兼容性，也看真实使用证据。」
          </p>
          <p style="font-size: 0.96rem; color: var(--ga-ink-muted); line-height: 1.7; margin: 0 0 20px;">
            本站不是模板榜单，也不是只列折算低价的导购页。我们以统一数据库收录 <strong>33 家机场实体档案</strong>、<strong>225 档结构化套餐</strong>、全平台代理客户端知识库与可追溯测速证据，把「商业推荐顺序」与「客观可复核数据」彻底分开。
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="/brands/" class="ga-btn ga-btn--primary">浏览 33 家品牌数据库 →</a>
            <a href="/tools/" class="ga-btn ga-btn--secondary">使用 6 大决策工具</a>
            <a href="/reviews/guangsuyun-deep-review/" class="ga-btn ga-btn--secondary">光速云深度评测</a>
            <a href="/search/" class="ga-btn ga-btn--secondary">全站搜索（Pagefind）</a>
          </div>
        </div>

        <div class="ga-card-ink" style="min-width: 260px; flex: 1; max-width: 380px;">
          <div style="font-family: var(--vp-font-family-mono); font-size: 0.75rem; color: var(--ga-sage); letter-spacing: 0.08em; margin-bottom: 10px;">
            RESEARCH LEDGER // 2026-12-05
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <div class="ga-mono" style="font-size: 1.65rem; font-weight: 700; color: #F3F0E8;">33 家</div>
              <div style="font-size: 0.78rem; color: #D4CEC1;">统一实体档案（含4家历史）</div>
            </div>
            <div>
              <div class="ga-mono" style="font-size: 1.65rem; font-weight: 700; color: #D66B48;">14 位</div>
              <div style="font-size: 0.78rem; color: #D4CEC1;">商业展示顺序（非性能排名）</div>
            </div>
            <div>
              <div class="ga-mono" style="font-size: 1.65rem; font-weight: 700; color: #829481;">225 档</div>
              <div style="font-size: 0.78rem; color: #D4CEC1;">实际付款与周期记录</div>
            </div>
            <div>
              <div class="ga-mono" style="font-size: 1.65rem; font-weight: 700; color: #F3F0E8;">16 家</div>
              <div style="font-size: 0.78rem; color: #D4CEC1;">08-11 原始测速图证据</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Primary Recommended Brand: 光速云 -->
    <section class="ga-card" style="margin-bottom: 24px; border-left: 5px solid var(--ga-accent);">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 14px;">
        <div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px;">
            <span class="ga-badge ga-badge--primary">本站第一主推品牌</span>
            <span class="ga-badge ga-badge--sage">2020年运营（资料记载）</span>
            <span class="ga-badge ga-badge--measured">含 08-11 测速图 + 08-19 实测原图</span>
            <span class="ga-badge ga-badge--vendor ga-mono">新人优惠码：AMM</span>
          </div>
          <h2 class="ga-serif" style="margin: 0; padding: 0; border: none; font-size: 1.58rem;">
            01. 光速云｜老牌综合型 · IEPL / 企业级内网专线 · 自研 + Clash 双支持
          </h2>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <a
            href="https://sahude.gsyvipaff.com/#/?code=keqgvT5Y"
            target="_blank"
            rel="nofollow sponsored noopener"
            class="ga-btn ga-btn--primary"
          >
            前往光速云注册（优惠码 AMM）↗
          </a>
          <a href="/brands/guangsuyun/" class="ga-btn ga-btn--secondary">完整档案</a>
        </div>
      </div>

      <p style="font-size: 0.94rem; color: var(--ga-ink-muted); line-height: 1.7; margin: 0 0 14px;">
        光速云是本站商业展示 #1 的综合型品牌。资料记载自 2020 年运营，采用 <strong>VLESS 协议</strong>与 <strong>IEPL + 企业级内网专线</strong>架构（部分套餐资料列有 IPLC），同时提供<strong>自研客户端</strong>与 <strong>Clash / Shadowrocket 第三方订阅</strong>。下方严格区分「实际付款金额」「年付折算」与「一次性永久流量包」：
      </p>

      <PackageTable slug="guangsuyun" />

      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-top: 10px; font-size: 0.82rem; color: var(--ga-ink-muted);">
        <span>披露：含推广链接，通过链接注册可能为本站带来佣金；商业主推不代表独立实测性能第一。</span>
        <a href="/reviews/guangsuyun-deep-review/" style="font-weight: 700; color: var(--ga-accent);">阅读光速云完整深度评测与图集 →</a>
      </div>
    </section>

    <!-- 14 Commercial Slots Preview -->
    <section class="ga-card" style="margin-bottom: 24px;">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 14px;">
        <div>
          <h2 class="ga-serif" style="margin: 0; padding: 0; border: none; font-size: 1.45rem;">
            商业展示顺序（{{ commercialBrands.length }} 个展示位）
          </h2>
          <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
            按 2026-12-02 清单编号建立 <code>commercialOrder</code>（商业展示顺序 ≠ 客观性能、稳定性或安全排名；全部 33 家见 <a href="/brands/">完整品牌库</a>）。
          </p>
        </div>
        <a href="/recommend/" class="ga-btn ga-btn--secondary" style="padding: 7px 14px; font-size: 0.84rem;">查看机场推荐专题 →</a>
      </div>

      <div class="ga-grid-4">
        <a
          v-for="b in commercialBrands"
          :key="b.id"
          :href="`/brands/${b.slug}/`"
          class="ga-card"
          :style="{
            background: 'var(--ga-paper)',
            padding: '12px 14px',
            textDecoration: 'none',
            borderLeft: b.commercialOrder === 1 ? '3px solid #D66B48' : '1px solid var(--ga-border)',
          }"
        >
          <div class="ga-mono" :style="{ fontSize: '0.74rem', color: b.commercialOrder === 1 ? '#D66B48' : 'var(--ga-ink-muted)' }">
            #{{ String(b.commercialOrder).padStart(2, '0') }} {{ b.commercialOrder === 1 ? '第一主推' : '重点推荐' }}
          </div>
          <div style="font-weight: 700; color: var(--ga-ink); margin: 2px 0;">{{ b.name }}</div>
          <div style="font-size: 0.78rem; color: var(--ga-ink-muted);">{{ b.entryPriceSummary }}</div>
        </a>
      </div>
    </section>

    <!-- Live Interactive Cost Calculator Preview -->
    <section style="margin-bottom: 24px;">
      <PackageCostCalculator />
    </section>

    <!-- Tools & Knowledge Matrix -->
    <section class="ga-grid-3" style="margin-bottom: 12px;">
      <a href="/tools/" class="ga-card" style="text-decoration: none; color: inherit;">
        <span class="ga-badge ga-badge--primary">TOOL SUITE</span>
        <h3 class="ga-serif" style="margin: 10px 0 6px; padding: 0; border: none;">6 大消费决策工具</h3>
        <p style="font-size: 0.86rem; color: var(--ga-ink-muted); margin: 0;">选机场助手、成本计算器、横向比较器、性能浏览器、客户端查询与历史数据核查。</p>
      </a>
      <a href="/clients/" class="ga-card" style="text-decoration: none; color: inherit;">
        <span class="ga-badge ga-badge--sage">CLIENT LAB</span>
        <h3 class="ga-serif" style="margin: 10px 0 6px; padding: 0; border: none;">全平台客户端知识库</h3>
        <p style="font-size: 0.86rem; color: var(--ga-ink-muted); margin: 0;">覆盖 Windows / Android / iOS / macOS / Linux / OpenWrt，含 Clash Verge Rev、v2rayN 等 10 款重点教程。</p>
      </a>
      <a href="/reviews/speedtest-batch-2026-08-11/" class="ga-card" style="text-decoration: none; color: inherit;">
        <span class="ga-badge ga-badge--measured">OBSERVATORY</span>
        <h3 class="ga-serif" style="margin: 10px 0 6px; padding: 0; border: none;">可追溯性能证据库</h3>
        <p style="font-size: 0.86rem; color: var(--ga-ink-muted); margin: 0;">保留 2026-08-11 原始测速截图与局限说明，区分 Measured、User Provided 与 Vendor Data。</p>
      </a>
    </section>
  </div>
</template>
