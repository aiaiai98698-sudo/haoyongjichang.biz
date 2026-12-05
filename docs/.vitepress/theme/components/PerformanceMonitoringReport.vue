<script setup lang="ts">
import { computed, ref } from 'vue';
import perfData from '../../../data/performance_tests.json';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
}>();

const record = computed(() => (perfData as any[]).find((p) => p.brandSlug === props.slug));
const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));
const showImage = ref(false);

const maxMbps = computed(() => {
  const rows = record.value?.userProvidedTextRecord?.rows || [];
  const vals = rows.map((r: any) => r.downloadMbps || 0);
  return Math.max(...vals, 550);
});

function latencyDotClass(ms: number | null) {
  if (ms === null) return 'ga-obs-dot--muted';
  if (ms <= 60) return 'ga-obs-dot--ok';
  if (ms <= 140) return 'ga-obs-dot--warn';
  return 'ga-obs-dot--bad';
}
</script>

<template>
  <section class="ga-observatory" :style="{ borderTop: `3px solid ${brand?.accentColor || '#D66B48'}` }">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
      <div>
        <div style="font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--ga-obs-muted); letter-spacing: 0.08em;">
          PERFORMANCE MONITORING REPORT // {{ brand?.name || slug }}
        </div>
        <h3 style="margin: 4px 0 0; font-size: 1.12rem;">网络性能与测速证据面板</h3>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <span v-if="record?.hasMeasuredScreenshot" class="ga-obs-pill">
          <span class="ga-obs-dot ga-obs-dot--ok"></span> Measured Data (review-required)
        </span>
        <span v-if="record?.userProvidedTextRecord" class="ga-obs-pill">
          <span class="ga-obs-dot ga-obs-dot--warn"></span> User Provided (2026-10-19)
        </span>
        <span v-if="!record?.hasMeasuredScreenshot && !record?.userProvidedTextRecord" class="ga-obs-pill">
          <span class="ga-obs-dot ga-obs-dot--muted"></span> Not Tested
        </span>
      </div>
    </div>

    <div v-if="record?.userProvidedTextRecord" class="ga-obs-panel" style="margin-bottom: 14px;">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-bottom: 12px; font-size: 0.8rem; color: var(--ga-obs-muted);">
        <span>记录时间：{{ record.userProvidedTextRecord.recordedDate }}（{{ record.userProvidedTextRecord.timeWindow }}）</span>
        <span>状态：User Provided（原始测试日志未提供，不作客观排名）</span>
      </div>

      <div style="display: grid; gap: 10px;">
        <div
          v-for="row in record.userProvidedTextRecord.rows"
          :key="row.region"
          class="ga-perf-row"
        >
          <div style="display: flex; align-items: center; gap: 6px; font-weight: 600;">
            <span class="ga-obs-dot" :class="latencyDotClass(row.latencyMs)"></span>
            <span>{{ row.region }}</span>
          </div>
          <div class="ga-mono" style="color: var(--ga-obs-muted);">{{ row.latencyRaw }}</div>
          <div style="background: #0A1018; border: 1px solid #22324A; border-radius: 6px; height: 10px; overflow: hidden;">
            <div
              :style="{
                width: row.downloadMbps ? `${Math.min(100, Math.round((row.downloadMbps / maxMbps) * 100))}%` : '0%',
                height: '100%',
                background: brand?.accentColor || '#D66B48',
              }"
            ></div>
          </div>
          <div class="ga-mono" style="text-align: right; font-weight: 600;">{{ row.downloadRaw }}</div>
        </div>
      </div>
    </div>

    <div v-if="record?.measuredBatch" class="ga-obs-panel">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;">
        <div style="font-size: 0.82rem; color: var(--ga-obs-muted); line-height: 1.55;">
          <div>
            <strong style="color: var(--ga-obs-text);">2026-08-11 原始测速截图</strong>
            · 测试时间：<span class="ga-mono">{{ record.measuredBatch.testedAt }}</span>
            · 显示协议：<span class="ga-mono">{{ record.measuredBatch.protocolDisplayed }}</span>
          </div>
          <div>工具：{{ record.measuredBatch.toolFamily }}｜数据状态：Measured（review-required）</div>
          <div v-if="record.measuredBatch.reviewNote" style="color: #FBBF24;">复核提示：{{ record.measuredBatch.reviewNote }}</div>
        </div>
        <button
          type="button"
          class="ga-btn ga-btn--secondary"
          style="padding: 6px 12px; font-size: 0.82rem;"
          @click="showImage = !showImage"
        >
          {{ showImage ? '收起原始测速截图' : '展开原始测速截图' }}
        </button>
      </div>

      <div v-if="showImage" style="margin-top: 14px; display: grid; gap: 12px;">
        <figure v-for="img in record.measuredBatch.images" :key="img" style="margin: 0;">
          <img
            :src="img"
            :alt="`${brand?.name || slug} 2026-08-11 节点测速截图，包含节点地区、协议、延迟和速度结果。`"
            loading="lazy"
            style="width: 100%; border-radius: 8px; border: 1px solid var(--ga-obs-border);"
          />
          <figcaption style="font-size: 0.78rem; color: var(--ga-obs-muted); margin-top: 6px;">
            测试时间：{{ record.measuredBatch.testedAt }}（Asia/Shanghai）。本图记录当次测试环境下的节点延迟与吞吐结果，仅代表该时间点和测试线路，不代表长期表现或所有用户体验。
          </figcaption>
        </figure>
      </div>

      <div style="margin-top: 10px; font-size: 0.76rem; color: var(--ga-obs-muted);">
        单日快照局限：不构成跨品牌客观排名、不证明 AI/流媒体解锁、不证明长期晚高峰稳定。
      </div>
    </div>

    <div v-if="!record?.userProvidedTextRecord && !record?.measuredBatch" class="ga-obs-panel" style="font-size: 0.86rem; color: var(--ga-obs-muted);">
      当前档案未提供逐地区延迟/下载测试记录或原始测速截图（<code>Not Tested</code>）。本站绝不通过品牌宣传语或同类品牌数据自动补齐测速结果。
    </div>
  </section>
</template>
