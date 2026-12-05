<script setup lang="ts">
import { computed } from 'vue';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
}>();

const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));
</script>

<template>
  <section v-if="brand" class="ga-observatory" :style="{ borderLeft: `4px solid ${brand.accentColor}` }">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
      <div>
        <div style="font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--ga-obs-muted); letter-spacing: 0.08em;">
          INFRASTRUCTURE SERVICE SNAPSHOT // {{ brand.id.toUpperCase() }}
        </div>
        <h3 style="margin: 4px 0 0; font-size: 1.15rem;">{{ brand.name }} 实体技术快照</h3>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <span v-if="brand.commercialOrder === 1" class="ga-obs-pill" style="border-color: #D66B48; color: #FDBA74;">商业展示 #1 · 第一主推</span>
        <span v-else-if="brand.commercialOrder" class="ga-obs-pill">商业展示 #{{ brand.commercialOrder }}</span>
        <span class="ga-obs-pill">档案序号 #{{ brand.archiveOrder }}（原 #{{ brand.originalArchiveNo }}）</span>
        <span class="ga-obs-pill">{{ brand.status === 'historical' ? 'Historical Archive' : 'Active Record' }}</span>
      </div>
    </div>

    <div class="ga-grid-4">
      <div class="ga-obs-panel">
        <div style="font-size: 0.72rem; color: var(--ga-obs-muted);">运营时间记录</div>
        <div class="ga-mono" style="font-size: 1rem; font-weight: 700; margin-top: 4px;">{{ brand.operatingSince }}</div>
      </div>
      <div class="ga-obs-panel">
        <div style="font-size: 0.72rem; color: var(--ga-obs-muted);">记录协议</div>
        <div class="ga-mono" style="font-size: 0.92rem; font-weight: 700; margin-top: 4px;">{{ brand.protocols.join(' / ') }}</div>
      </div>
      <div class="ga-obs-panel">
        <div style="font-size: 0.72rem; color: var(--ga-obs-muted);">线路资料分类</div>
        <div style="font-size: 0.9rem; font-weight: 700; margin-top: 4px;">{{ brand.routeType }}</div>
      </div>
      <div class="ga-obs-panel">
        <div style="font-size: 0.72rem; color: var(--ga-obs-muted);">已核套餐数量</div>
        <div class="ga-mono" style="font-size: 1rem; font-weight: 700; margin-top: 4px;">
          {{ brand.hasPackageTable ? `${brand.packageCount} 档` : '完整表缺失' }}
        </div>
      </div>
    </div>

    <div style="margin-top: 12px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; font-size: 0.82rem; color: var(--ga-obs-muted);">
      <span>客户端政策：<strong style="color: var(--ga-obs-text);">{{ brand.clientMode.label }}</strong></span>
      <span>最近核查：<span class="ga-mono">{{ brand.updatedAt }}</span>｜数据状态：{{ brand.evidenceStatus }}</span>
    </div>
  </section>
</template>
