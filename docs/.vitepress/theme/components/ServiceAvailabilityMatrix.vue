<script setup lang="ts">
import { computed } from 'vue';
import streamData from '../../../data/streaming_tests.json';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
}>();

const entry = computed(() => (streamData as any[]).find((s) => s.brandSlug === props.slug));
const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));

const aiServices = computed(() => (entry.value?.services || []).filter((s: any) => ['ChatGPT', 'Claude', 'Gemini'].includes(s.service)));
const mediaServices = computed(() => (entry.value?.services || []).filter((s: any) => !['ChatGPT', 'Claude', 'Gemini'].includes(s.service)));

function dotClass(status: string) {
  if (status === 'Measured Supported') return 'ga-obs-dot--ok';
  if (status === 'Vendor Data' || status === 'Partial') return 'ga-obs-dot--warn';
  if (status === 'Measured Unavailable') return 'ga-obs-dot--bad';
  return 'ga-obs-dot--muted';
}
</script>

<template>
  <section class="ga-observatory" :style="{ borderTop: `3px solid ${brand?.accentColor || '#829481'}` }">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
      <div>
        <div style="font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--ga-obs-muted); letter-spacing: 0.08em;">
          SERVICE AVAILABILITY MATRIX // AI & STREAMING
        </div>
        <h3 style="margin: 4px 0 0; font-size: 1.12rem;">AI 工具与流媒体状态矩阵（{{ brand?.name || slug }}）</h3>
      </div>
      <span class="ga-obs-pill">来源：{{ entry?.source || '推广机场品牌清单.txt' }}</span>
    </div>

    <div style="margin-bottom: 14px;">
      <div style="font-size: 0.78rem; color: var(--ga-obs-muted); margin-bottom: 8px; font-weight: 700;">AI 工具可用性记录</div>
      <div class="ga-grid-3">
        <div v-for="item in aiServices" :key="item.service" class="ga-obs-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <strong style="font-size: 0.92rem;">{{ item.service }}</strong>
            <span class="ga-obs-pill">
              <span class="ga-obs-dot" :class="dotClass(item.status)"></span>
              {{ item.status }}
            </span>
          </div>
          <div style="font-size: 0.76rem; color: var(--ga-obs-muted); margin-top: 6px;">{{ item.note }}</div>
        </div>
      </div>
    </div>

    <div>
      <div style="font-size: 0.78rem; color: var(--ga-obs-muted); margin-bottom: 8px; font-weight: 700;">主流流媒体可用性记录</div>
      <div class="ga-grid-3">
        <div v-for="item in mediaServices" :key="item.service" class="ga-obs-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <strong style="font-size: 0.92rem;">{{ item.service }}</strong>
            <span class="ga-obs-pill">
              <span class="ga-obs-dot" :class="dotClass(item.status)"></span>
              {{ item.status }}
            </span>
          </div>
          <div style="font-size: 0.76rem; color: var(--ga-obs-muted); margin-top: 6px;">{{ item.note }}</div>
        </div>
      </div>
    </div>

    <p style="margin: 12px 0 0; font-size: 0.76rem; color: var(--ga-obs-muted);">
      状态说明：<code>Vendor Data</code> 表示源自品牌资料/档案文字记录；<code>Partial</code> 表示视具体节点与地区而定；<code>Not Tested</code> 表示缺少逐项测试记录，绝不伪造全绿解锁。
    </p>
  </section>
</template>
