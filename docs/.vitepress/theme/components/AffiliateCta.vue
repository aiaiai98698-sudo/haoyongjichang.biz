<script setup lang="ts">
import { computed } from 'vue';
import brandsData from '../../../data/brands.json';

const props = defineProps<{
  slug: string;
  label?: string;
}>();

const brand = computed(() => (brandsData as any[]).find((b) => b.slug === props.slug));
</script>

<template>
  <div v-if="brand && brand.status !== 'historical' && brand.affiliateUrl" class="ga-card" style="border-left: 4px solid var(--ga-accent); margin: 20px 0;">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px;">
      <div>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
          <span v-if="brand.commercialOrder === 1" class="ga-badge ga-badge--primary">本站第一主推</span>
          <span v-else-if="brand.commercialOrder" class="ga-badge ga-badge--vendor">商业展示 #{{ brand.commercialOrder }}</span>
          <strong style="font-size: 1.05rem;">{{ brand.name }}</strong>
          <span v-if="brand.couponCode" class="ga-badge ga-badge--sage ga-mono">优惠码：{{ brand.couponCode }}</span>
        </div>
        <p style="margin: 0; font-size: 0.84rem; color: var(--ga-ink-muted);">
          含推广链接，通过链接注册可能为本站带来佣金。本站非品牌官方，不承诺退款、隐私、安全或长期性能。
        </p>
      </div>
      <a
        :href="brand.affiliateUrl"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="ga-btn ga-btn--primary"
      >
        {{ label || `前往 ${brand.name} 核实入口 ↗` }}
      </a>
    </div>
  </div>

  <div v-else-if="brand && brand.status === 'historical'" class="ga-card" style="border-left: 4px solid #64748B; margin: 20px 0;">
    <strong>历史归档提示（{{ brand.name }}）：</strong>
    该品牌属于 2026-08-09 历史归档记录（<code>status: historical</code>），历史注册入口与价格不得直接视为当前有效，本站不提供活跃推荐按钮。
  </div>
</template>
