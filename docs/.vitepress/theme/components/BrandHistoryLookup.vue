<script setup lang="ts">
import { computed, ref } from 'vue';
import historyData from '../../../data/price_history.json';
import auditMeta from '../../../data/audit_meta.json';

const query = ref('');

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return (historyData as any[]).filter((item) => {
    if (!q) return true;
    return (
      item.brandName.toLowerCase().includes(q) ||
      item.historicalValue.toLowerCase().includes(q) ||
      item.currentRecord.toLowerCase().includes(q)
    );
  });
});
</script>

<template>
  <div class="ga-card">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px;">
      <div>
        <h3 style="margin: 0;">6. 品牌历史数据、价格变更与差异查询器</h3>
        <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
          追溯新旧摘要价格冲突、下线周期套餐以及 4 家历史归档品牌（不伪装为在售推荐）。
        </p>
      </div>
      <input v-model="query" type="search" placeholder="搜索品牌或历史记录..." class="ga-input" style="width: 100%; max-width: 280px;" />
    </div>

    <div class="ga-card" style="background: var(--ga-paper); margin-bottom: 14px; font-size: 0.86rem;">
      <strong>待确认事项（{{ auditMeta.commercialHeaderDiscrepancy.status }}）：</strong>
      {{ auditMeta.commercialHeaderDiscrepancy.note }}
    </div>

    <table>
      <thead>
        <tr>
          <th>品牌</th>
          <th>变更/冲突类型</th>
          <th>历史记录 / 旧摘要</th>
          <th>当前档案基准</th>
          <th>记录日期</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in filtered" :key="item.id">
          <td>
            <a :href="`/brands/${item.brandSlug}/`" style="font-weight: 700; color: var(--ga-ink);">
              {{ item.brandName }}
            </a>
          </td>
          <td class="ga-mono" style="font-size: 0.8rem;">{{ item.type }}</td>
          <td style="font-size: 0.85rem;">{{ item.historicalValue }}</td>
          <td style="font-size: 0.85rem;">{{ item.currentRecord }}</td>
          <td class="ga-mono">{{ item.recordedAt }}</td>
          <td><EvidenceBadge :status="item.status" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
