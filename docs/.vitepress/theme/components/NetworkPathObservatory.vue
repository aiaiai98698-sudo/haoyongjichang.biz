<script setup lang="ts">
import { computed } from 'vue';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
}>();

const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));
</script>

<template>
  <section class="ga-observatory">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px;">
      <div>
        <div style="font-family: var(--vp-font-family-mono); font-size: 0.72rem; color: var(--ga-obs-muted); letter-spacing: 0.08em;">
          NETWORK PATH OBSERVATORY // ARCHITECTURE SCHEMATIC
        </div>
        <h3 style="margin: 4px 0 0; font-size: 1.12rem;">传输路径原理示意（{{ brand?.name || slug }}）</h3>
      </div>
      <span class="ga-obs-pill">原理示意 · 非实测拓扑抓包</span>
    </div>

    <div class="ga-obs-panel" style="overflow-x: auto;">
      <svg viewBox="0 0 860 155" width="100%" style="min-width: 620px; display: block;" role="img" :aria-label="`${brand?.name || slug} 线路传输原理示意图`">
        <defs>
          <marker id="arrowObs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#90A4BE" />
          </marker>
        </defs>

        <rect x="12" y="34" width="150" height="72" rx="10" fill="#18263A" stroke="#2D4260" />
        <text x="87" y="64" text-anchor="middle" fill="#E6EDF5" font-size="13" font-weight="700">用户终端设备</text>
        <text x="87" y="86" text-anchor="middle" fill="#90A4BE" font-size="11">{{ brand?.clientMode?.mode === 'exclusive-only' ? '专属客户端' : 'Clash / 订阅端' }}</text>

        <line x1="162" y1="70" x2="218" y2="70" stroke="#90A4BE" stroke-width="2" marker-end="url(#arrowObs)" />
        <text x="190" y="58" text-anchor="middle" fill="#90A4BE" font-size="10">{{ brand?.protocols?.[0] || '加密隧道' }}</text>

        <rect x="224" y="34" width="160" height="72" rx="10" fill="#18263A" stroke="#2D4260" />
        <text x="304" y="64" text-anchor="middle" fill="#E6EDF5" font-size="13" font-weight="700">境内接入入口</text>
        <text x="304" y="86" text-anchor="middle" fill="#90A4BE" font-size="11">BGP 接入 / 调度节点</text>

        <line x1="384" y1="70" x2="466" y2="70" :stroke="brand?.accentColor || '#D66B48'" stroke-width="4" marker-end="url(#arrowObs)" />
        <text x="425" y="55" text-anchor="middle" fill="#E6EDF5" font-size="10" font-weight="700">跨境传输链路</text>
        <text x="425" y="90" text-anchor="middle" fill="#90A4BE" font-size="9.5">Vendor Data 声明</text>

        <rect x="472" y="34" width="168" height="72" rx="10" fill="#18263A" stroke="#2D4260" />
        <text x="556" y="64" text-anchor="middle" fill="#E6EDF5" font-size="13" font-weight="700">海外落地出口</text>
        <text x="556" y="86" text-anchor="middle" fill="#90A4BE" font-size="11">港 / 台 / 日 / 新 / 美等</text>

        <line x1="640" y1="70" x2="692" y2="70" stroke="#90A4BE" stroke-width="2" marker-end="url(#arrowObs)" />

        <rect x="698" y="34" width="150" height="72" rx="10" fill="#18263A" stroke="#2D4260" />
        <text x="773" y="64" text-anchor="middle" fill="#E6EDF5" font-size="13" font-weight="700">目标网络服务</text>
        <text x="773" y="86" text-anchor="middle" fill="#90A4BE" font-size="11">AI / 流媒体 / 办公</text>
      </svg>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; font-size: 0.8rem;">
      <span class="ga-obs-pill">声明线路：{{ brand?.routeType || '待核实' }}</span>
      <span class="ga-obs-pill">记录协议：{{ (brand?.protocols || []).join(' / ') }}</span>
      <span class="ga-obs-pill">架构状态：Vendor Data（原理示意，非物理路由证明）</span>
    </div>
  </section>
</template>
