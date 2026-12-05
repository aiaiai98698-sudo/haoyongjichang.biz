<script setup lang="ts">
import { computed, ref } from 'vue';
import brandsData from '../../../data/brands.json';
import perfData from '../../../data/performance_tests.json';
import streamData from '../../../data/streaming_tests.json';

const allBrands = brandsData as any[];
const selectedSlugs = ref<string[]>(['guangsuyun', 'muguangjiasu', 'feimaoyun']);

function toggleSlug(slug: string) {
  if (selectedSlugs.value.includes(slug)) {
    if (selectedSlugs.value.length > 2) {
      selectedSlugs.value = selectedSlugs.value.filter((s) => s !== slug);
    }
  } else if (selectedSlugs.value.length < 4) {
    selectedSlugs.value = [...selectedSlugs.value, slug];
  }
}

const compared = computed(() => {
  return selectedSlugs.value
    .map((slug) => {
      const b = allBrands.find((x) => x.slug === slug);
      if (!b) return null;
      const p = (perfData as any[]).find((x) => x.brandSlug === slug);
      const s = (streamData as any[]).find((x) => x.brandSlug === slug);
      const hk = p?.userProvidedTextRecord?.rows?.find((r: any) => r.region === '香港');
      const chatgpt = s?.services?.find((sv: any) => sv.service === 'ChatGPT');
      const nf = s?.services?.find((sv: any) => sv.service === 'Netflix');
      return {
        brand: b,
        hkSummary: hk ? `${hk.latencyRaw} / ${hk.downloadRaw} (2026-10-19 文字记录)` : '数据缺失 / 未提供',
        measuredBadge: p?.hasMeasuredScreenshot ? '有 2026-08-11 截图 (review-required)' : '无截图',
        chatgptStatus: chatgpt?.status || 'Not Tested',
        nfStatus: nf?.status || 'Not Tested',
      };
    })
    .filter(Boolean) as any[];
});
</script>

<template>
  <div class="ga-card">
    <div style="margin-bottom: 12px;">
      <h3 style="margin: 0;">3. 机场横向比较器（支持 2–4 家同台对比）</h3>
      <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
        点选 2 至 4 个品牌进行字段级对比。缺失字段明确标注“数据缺失 / 未核实”，不自动补齐。
      </p>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px;">
      <button
        v-for="b in allBrands"
        :key="b.slug"
        type="button"
        class="ga-badge"
        :class="selectedSlugs.includes(b.slug) ? 'ga-badge--primary' : 'ga-badge--unknown'"
        style="cursor: pointer;"
        @click="toggleSlug(b.slug)"
      >
        {{ b.name }}
        <span v-if="b.status === 'historical'">(历史)</span>
      </button>
    </div>

    <table>
      <thead>
        <tr>
          <th>对比维度</th>
          <th v-for="c in compared" :key="c.brand.slug">
            <a :href="`/brands/${c.brand.slug}/`" style="color: var(--ga-ink);">{{ c.brand.name }}</a>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>档案状态</strong></td>
          <td v-for="c in compared" :key="c.brand.slug">
            {{ c.brand.status === 'historical' ? '历史归档 (Historical)' : '在售资料记录' }}
          </td>
        </tr>
        <tr>
          <td><strong>商业展示顺序</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono">
            {{ c.brand.commercialOrder ? `商业位 #${c.brand.commercialOrder}` : '非首页展示位' }}
          </td>
        </tr>
        <tr>
          <td><strong>开业/运营记录</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono">{{ c.brand.operatingSince }}</td>
        </tr>
        <tr>
          <td><strong>入门价格记录</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono">{{ c.brand.entryPriceSummary }}</td>
        </tr>
        <tr>
          <td><strong>完整套餐表</strong></td>
          <td v-for="c in compared" :key="c.brand.slug">
            {{ c.brand.hasPackageTable ? `已记录 ${c.brand.packageCount} 档` : '数据缺失（仅入门规格）' }}
          </td>
        </tr>
        <tr>
          <td><strong>优惠码记录</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono">{{ c.brand.couponCode || '未提供' }}</td>
        </tr>
        <tr>
          <td><strong>线路声明</strong></td>
          <td v-for="c in compared" :key="c.brand.slug">{{ c.brand.routeType }}</td>
        </tr>
        <tr>
          <td><strong>记录协议</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono">{{ c.brand.protocols.join(' / ') }}</td>
        </tr>
        <tr>
          <td><strong>客户端政策</strong></td>
          <td v-for="c in compared" :key="c.brand.slug">{{ c.brand.clientMode.label }}</td>
        </tr>
        <tr>
          <td><strong>香港测速文字记录</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono" style="font-size: 0.82rem;">{{ c.hkSummary }}</td>
        </tr>
        <tr>
          <td><strong>2026-08-11 测速图</strong></td>
          <td v-for="c in compared" :key="c.brand.slug">{{ c.measuredBadge }}</td>
        </tr>
        <tr>
          <td><strong>ChatGPT / Netflix 状态</strong></td>
          <td v-for="c in compared" :key="c.brand.slug" class="ga-mono" style="font-size: 0.82rem;">
            {{ c.chatgptStatus }} / {{ c.nfStatus }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
