<script setup lang="ts">
import { computed, ref } from 'vue';
import packagesData from '../../../data/packages.json';
import brandsData from '../../../data/brands.json';

const selectedCycle = ref<'all' | '月付' | '年付' | '一次性付费'>('all');
const brandFilter = ref('all');
const sortBy = ref<'priceAsc' | 'perGbAsc' | 'brandOrder'>('priceAsc');

const activeBrandSlugs = computed(() => new Set((brandsData as any[]).filter((b) => b.status === 'active').map((b) => b.slug)));

const brandOptions = computed(() => {
  const seen = new Map<string, string>();
  for (const p of packagesData as any[]) {
    if (p.status !== 'Historical' && activeBrandSlugs.value.has(p.brandSlug)) {
      seen.set(p.brandSlug, p.brandName);
    }
  }
  return Array.from(seen.entries()).map(([slug, name]) => ({ slug, name }));
});

const filteredPackages = computed(() => {
  const list = (packagesData as any[])
    .filter((p) => {
      if (p.status === 'Historical' || !activeBrandSlugs.value.has(p.brandSlug)) return false;
      if (brandFilter.value !== 'all' && p.brandSlug !== brandFilter.value) return false;
      if (selectedCycle.value !== 'all') {
        if (selectedCycle.value === '年付' && p.billingCycle !== '年付' && p.billingCycle !== '1年') return false;
        if (selectedCycle.value !== '年付' && p.billingCycle !== selectedCycle.value) return false;
      }
      return p.actualPriceCny !== null;
    })
    .map((p) => {
      const cnyPerGb = p.trafficGb && p.actualPriceCny ? Number((p.actualPriceCny / p.trafficGb).toFixed(3)) : null;
      return { ...p, cnyPerGb };
    });

  if (sortBy.value === 'priceAsc') {
    return [...list].sort((a, b) => (a.actualPriceCny ?? 99999) - (b.actualPriceCny ?? 99999));
  }
  if (sortBy.value === 'perGbAsc') {
    return [...list].sort((a, b) => (a.cnyPerGb ?? 99999) - (b.cnyPerGb ?? 99999));
  }
  return list;
});
</script>

<template>
  <div class="ga-card">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 14px;">
      <div>
        <h3 style="margin: 0;">2. 套餐成本计算器（实际付款 vs 折算参考）</h3>
        <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
          仅统计已记录明确价格表的在售品牌套餐。一次性套餐不折算月付，年付折算明确标注“年付折算，非月付”。
        </p>
      </div>
      <span class="ga-badge ga-badge--sage ga-mono">{{ filteredPackages.length }} 档套餐</span>
    </div>

    <div class="ga-grid-3" style="margin-bottom: 14px;">
      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        筛选品牌
        <select v-model="brandFilter" class="ga-select">
          <option value="all">全部有完整套餐表品牌（{{ brandOptions.length }}家）</option>
          <option v-for="b in brandOptions" :key="b.slug" :value="b.slug">{{ b.name }}</option>
        </select>
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        付款周期
        <select v-model="selectedCycle" class="ga-select">
          <option value="all">全部付款周期</option>
          <option value="月付">月付</option>
          <option value="年付">年付 / 1年</option>
          <option value="一次性付费">一次性付费（不限时）</option>
        </select>
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        排序方式
        <select v-model="sortBy" class="ga-select">
          <option value="priceAsc">按实际单次付款从低到高</option>
          <option value="perGbAsc">按单次付款流量单价（¥/GB）</option>
          <option value="brandOrder">按数据库默认顺序</option>
        </select>
      </label>
    </div>

    <table>
      <thead>
        <tr>
          <th>品牌</th>
          <th>套餐名称</th>
          <th>付款周期</th>
          <th>实际付款</th>
          <th>折算说明</th>
          <th>流量额度与重置</th>
          <th>单次周期单价</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="pkg in filteredPackages.slice(0, 45)" :key="pkg.id">
          <td>
            <a :href="`/brands/${pkg.brandSlug}/`" style="font-weight: 700; color: var(--ga-ink);">
              {{ pkg.brandName }}
            </a>
          </td>
          <td>{{ pkg.name }}</td>
          <td>{{ pkg.billingCycle }}</td>
          <td class="ga-mono"><strong>¥{{ pkg.actualPriceCny }}</strong></td>
          <td class="ga-mono" style="font-size: 0.82rem;">
            <span v-if="pkg.isOneTime">一次性包（不可当月付）</span>
            <span v-else-if="pkg.isMonthlyEquivalent">年付折算约 ¥{{ pkg.monthlyEquivalentCny }}/月</span>
            <span v-else-if="pkg.billingCycle === '月付'">当月实付</span>
            <span v-else>{{ pkg.resetRule }}</span>
          </td>
          <td style="font-size: 0.84rem;">
            <span class="ga-mono">{{ pkg.trafficText }}</span> · {{ pkg.resetRule }}
          </td>
          <td class="ga-mono">{{ pkg.cnyPerGb !== null ? `¥${pkg.cnyPerGb}/GB` : '—' }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="filteredPackages.length > 45" style="font-size: 0.8rem; color: var(--ga-ink-muted); margin-top: 8px;">
      当前展示前 45 档匹配套餐；请通过上方品牌或周期筛选聚焦对比。
    </p>
  </div>
</template>
