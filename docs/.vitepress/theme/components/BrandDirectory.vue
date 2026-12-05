<script setup lang="ts">
import { computed, ref } from 'vue';
import brandsData from '../../../data/brands.json';

const search = ref('');
const statusScope = ref<'all' | 'commercial' | 'active' | 'historical'>('all');
const protocolFilter = ref('all');
const clientFilter = ref<'all' | 'thirdparty' | 'exclusive'>('all');
const sortMode = ref<'commercial' | 'archive' | 'price'>('commercial');

const filteredBrands = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = (brandsData as any[]).filter((b) => {
    if (statusScope.value === 'commercial' && b.commercialOrder === null) return false;
    if (statusScope.value === 'active' && b.status !== 'active') return false;
    if (statusScope.value === 'historical' && b.status !== 'historical') return false;

    if (protocolFilter.value !== 'all') {
      if (!b.protocols.some((p: string) => p.toLowerCase().includes(protocolFilter.value.toLowerCase()))) return false;
    }

    if (clientFilter.value === 'thirdparty' && b.clientMode.supportsThirdPartySub !== true) return false;
    if (clientFilter.value === 'exclusive' && !['exclusive-only', 'exclusive-unconfirmed-thirdparty'].includes(b.clientMode.mode)) return false;

    if (q) {
      const hay = `${b.name} ${b.slug} ${b.routeType} ${b.protocols.join(' ')} ${b.entryPriceSummary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return [...list].sort((a, b) => {
    if (sortMode.value === 'commercial') {
      const ca = a.commercialOrder ?? 999;
      const cb = b.commercialOrder ?? 999;
      if (ca !== cb) return ca - cb;
      return a.archiveOrder - b.archiveOrder;
    }
    if (sortMode.value === 'price') {
      const pa = a.minMonthlyCny ?? 9999;
      const pb = b.minMonthlyCny ?? 9999;
      if (pa !== pb) return pa - pb;
      return a.archiveOrder - b.archiveOrder;
    }
    return a.archiveOrder - b.archiveOrder;
  });
});
</script>

<template>
  <div>
    <div class="ga-card" style="margin-bottom: 18px;">
      <div class="ga-grid-4" style="margin-bottom: 12px;">
        <label style="display: grid; gap: 4px; font-size: 0.82rem; font-weight: 600;">
          搜索品牌 / 协议 / 线路
          <input v-model="search" type="search" placeholder="例如：光速云、VLESS、IEPL..." class="ga-input" />
        </label>

        <label style="display: grid; gap: 4px; font-size: 0.82rem; font-weight: 600;">
          品牌范围
          <select v-model="statusScope" class="ga-select">
            <option value="all">全部 33 家实体档案</option>
            <option value="commercial">仅 14 个商业展示位置</option>
            <option value="active">仅在售记录（29家）</option>
            <option value="historical">仅历史归档（4家）</option>
          </select>
        </label>

        <label style="display: grid; gap: 4px; font-size: 0.82rem; font-weight: 600;">
          客户端与订阅策略
          <select v-model="clientFilter" class="ga-select">
            <option value="all">全部客户端类型</option>
            <option value="thirdparty">支持第三方订阅（Clash/小火箭）</option>
            <option value="exclusive">专属客户端为主</option>
          </select>
        </label>

        <label style="display: grid; gap: 4px; font-size: 0.82rem; font-weight: 600;">
          排序方式
          <select v-model="sortMode" class="ga-select">
            <option value="commercial">商业展示顺序优先（1–14）</option>
            <option value="archive">原始档案序号（01–33）</option>
            <option value="price">月付实际起步价从低到高</option>
          </select>
        </label>
      </div>

      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; font-size: 0.84rem; color: var(--ga-ink-muted);">
        <span>当前显示：<strong>{{ filteredBrands.length }}</strong> / 33 家（商业顺序不等于客观性能或稳定性排名）</span>
        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          <button
            v-for="p in ['all', 'VLESS', 'Shadowsocks', 'Trojan', 'Hysteria']"
            :key="p"
            type="button"
            class="ga-badge"
            :class="protocolFilter === p ? 'ga-badge--primary' : 'ga-badge--unknown'"
            style="cursor: pointer;"
            @click="protocolFilter = p"
          >
            {{ p === 'all' ? '全部协议' : p }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="filteredBrands.length === 0" class="ga-card" style="text-align: center; padding: 36px 20px;">
      <p style="margin: 0 0 12px; font-weight: 600;">未找到符合当前筛选条件的机场品牌。</p>
      <button
        type="button"
        class="ga-btn ga-btn--secondary"
        @click="search = ''; statusScope = 'all'; protocolFilter = 'all'; clientFilter = 'all';"
      >
        重置所有筛选条件
      </button>
    </div>

    <div v-else class="ga-grid-3">
      <article
        v-for="b in filteredBrands"
        :key="b.id"
        class="ga-card"
        :style="{ borderTop: `4px solid ${b.accentColor}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }"
      >
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
            <span v-if="b.commercialOrder === 1" class="ga-badge ga-badge--primary">第一主推 · 商业位 #1</span>
            <span v-else-if="b.commercialOrder" class="ga-badge ga-badge--vendor">商业位 #{{ b.commercialOrder }}</span>
            <span v-else-if="b.status === 'historical'" class="ga-badge ga-badge--historical">历史档案</span>
            <span v-else class="ga-badge ga-badge--unknown">档案 #{{ b.archiveOrder }}</span>
            <span class="ga-mono" style="font-size: 0.75rem; color: var(--ga-ink-muted);">更新 {{ b.updatedAt }}</span>
          </div>

          <h3 style="margin: 0 0 6px; font-size: 1.15rem; line-height: 1.35; border: none; padding: 0;">
            <a :href="`/brands/${b.slug}/`" style="color: var(--ga-ink); text-decoration: none;">{{ b.name }}</a>
          </h3>

          <div class="ga-mono" style="font-size: 0.84rem; font-weight: 600; color: var(--ga-accent-dark); line-height: 1.45; margin-bottom: 8px;">
            {{ b.entryPriceSummary }}
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 10px;">
            <span class="ga-badge ga-badge--unknown">{{ b.routeType }}</span>
            <span class="ga-badge ga-badge--unknown">{{ b.protocols.join('/') }}</span>
            <span v-if="b.hasMeasuredSpeedtest" class="ga-badge ga-badge--measured">含 08-11 测速图</span>
          </div>

          <p style="font-size: 0.84rem; color: var(--ga-ink-muted); line-height: 1.55; margin: 0 0 12px;">
            {{ b.clientMode.label }} · {{ b.hasPackageTable ? `已录 ${b.packageCount} 档套餐` : '完整套餐表缺失' }}
          </p>
        </div>

        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding-top: 10px; border-top: 1px solid var(--ga-border);">
          <a :href="`/brands/${b.slug}/`" style="font-weight: 700; font-size: 0.88rem; color: var(--ga-ink);">
            进入品牌档案 →
          </a>
          <a
            v-if="b.status !== 'historical' && b.affiliateUrl"
            :href="b.affiliateUrl"
            target="_blank"
            rel="nofollow sponsored noopener"
            style="font-size: 0.82rem; color: var(--ga-accent); font-weight: 600;"
          >
            核实入口 ↗
          </a>
          <span v-else style="font-size: 0.78rem; color: #64748B;">历史非在售</span>
        </div>
      </article>
    </div>
  </div>
</template>
