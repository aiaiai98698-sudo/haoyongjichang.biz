<script setup lang="ts">
import { computed } from 'vue';
import packagesData from '../../../data/packages.json';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
  includeHistorical?: boolean;
}>();

const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));
const rows = computed(() => {
  return (packagesData as any[]).filter((p) => {
    if (p.brandSlug !== props.slug) return false;
    if (!props.includeHistorical && brand.value?.status !== 'historical' && p.status === 'Historical') return false;
    return true;
  });
});
</script>

<template>
  <div v-if="rows.length > 0" style="margin: 16px 0;">
    <table>
      <thead>
        <tr>
          <th>套餐名称</th>
          <th>付款周期</th>
          <th>实际付款</th>
          <th>折算参考</th>
          <th>流量额度</th>
          <th>重置规则</th>
          <th>设备 / 倍率</th>
          <th>来源状态</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="pkg in rows" :key="pkg.id">
          <td><strong>{{ pkg.name }}</strong></td>
          <td>{{ pkg.billingCycle }}</td>
          <td class="ga-mono"><strong>{{ pkg.actualPriceCny !== null ? `¥${pkg.actualPriceCny}` : '待核实' }}</strong></td>
          <td class="ga-mono">
            <span v-if="pkg.isOneTime">一次性（不折算月付）</span>
            <span v-else-if="pkg.isMonthlyEquivalent">约 ¥{{ pkg.monthlyEquivalentCny }}/月（年/多月折算）</span>
            <span v-else-if="pkg.billingCycle === '月付'">月付基准</span>
            <span v-else>—</span>
          </td>
          <td class="ga-mono">{{ pkg.trafficText }}</td>
          <td>{{ pkg.resetRule }}</td>
          <td>{{ pkg.deviceLimit }} / {{ pkg.multiplier }}</td>
          <td><EvidenceBadge :status="pkg.status" /></td>
        </tr>
      </tbody>
    </table>
    <p style="font-size: 0.8rem; color: var(--ga-ink-muted); margin-top: 8px;">
      注：资料记录价格不等于实时售价；一次性套餐不可当成月付套餐比较，年付折算月均不代表按月付款价格。
    </p>
  </div>
  <div v-else class="ga-card" style="border-left: 4px solid #94A3B8; margin: 16px 0;">
    <strong>套餐表缺失说明：</strong>
    原始档案未提供 {{ brand?.name || slug }} 的完整多档套餐表（仅记录入门规格：<code>{{ brand?.entryPriceSummary || '待核实' }}</code>），本站不自动推算实际付款金额。
  </div>
</template>
