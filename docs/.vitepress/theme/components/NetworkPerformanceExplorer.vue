<script setup lang="ts">
import { computed, ref } from 'vue';
import perfData from '../../../data/performance_tests.json';

const filterMode = ref<'all' | 'measured' | 'text'>('all');
const selectedBrandSlug = ref('guangsuyun');

const filtered = computed(() => {
  return (perfData as any[]).filter((r) => {
    if (filterMode.value === 'measured') return r.hasMeasuredScreenshot;
    if (filterMode.value === 'text') return Boolean(r.userProvidedTextRecord);
    return r.hasMeasuredScreenshot || Boolean(r.userProvidedTextRecord);
  });
});

const activeRecord = computed(() => (perfData as any[]).find((r) => r.brandSlug === selectedBrandSlug.value));
</script>

<template>
  <div class="ga-card">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 12px;">
      <div>
        <h3 style="margin: 0;">4. 网络性能报告与原始证据浏览器</h3>
        <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
          查看 2026-08-11 原始测速截图（16家，<code>review-required</code>）与 2026-10-19 文字测速记录（<code>User Provided</code>）。
        </p>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 10px; width: 100%;">
        <select v-model="filterMode" class="ga-select">
          <option value="all">全部有测速资料品牌（{{ filtered.length }}）</option>
          <option value="measured">仅 2026-08-11 原始截图（16家）</option>
          <option value="text">仅 2026-10-19 文字记录</option>
        </select>
        <select v-model="selectedBrandSlug" class="ga-select">
          <option v-for="r in filtered" :key="r.brandSlug" :value="r.brandSlug">
            {{ r.brandName }}
          </option>
        </select>
      </div>
    </div>

    <PerformanceMonitoringReport v-if="activeRecord" :slug="activeRecord.brandSlug" />
  </div>
</template>
