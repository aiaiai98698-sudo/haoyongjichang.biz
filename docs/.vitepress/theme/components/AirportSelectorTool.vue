<script setup lang="ts">
import { computed, ref } from 'vue';
import brandsData from '../../../data/brands.json';
import packagesData from '../../../data/packages.json';
import streamData from '../../../data/streaming_tests.json';

const maxBudget = ref(35);
const cyclePref = ref<'all' | 'monthly' | 'annual' | 'onetime'>('all');
const minTraffic = ref(60);
const requireThirdParty = ref<'any' | 'yes' | 'exclusive'>('any');
const requireAiSupport = ref(false);
const includeMissingTables = ref(false);

const results = computed(() => {
  const activeBrands = (brandsData as any[]).filter((b) => b.status === 'active');
  const out: any[] = [];

  for (const b of activeBrands) {
    if (!includeMissingTables.value && !b.hasPackageTable) continue;
    if (requireThirdParty.value === 'yes' && b.clientMode.supportsThirdPartySub !== true) continue;
    if (requireThirdParty.value === 'exclusive' && !['exclusive-only', 'exclusive-unconfirmed-thirdparty'].includes(b.clientMode.mode)) continue;

    const st = (streamData as any[]).find((x) => x.brandSlug === b.slug);
    const chatgpt = st?.services?.find((s: any) => s.service === 'ChatGPT');
    if (requireAiSupport.value && (!chatgpt || !['Vendor Data', 'Measured Supported', 'Partial'].includes(chatgpt.status))) continue;

    const brandPkgs = (packagesData as any[]).filter((p) => p.brandSlug === b.slug && p.status !== 'Historical');
    const matchingPkgs = brandPkgs.filter((p) => {
      if (cyclePref.value === 'monthly' && p.billingCycle !== '月付') return false;
      if (cyclePref.value === 'annual' && p.billingCycle !== '年付' && p.billingCycle !== '1年') return false;
      if (cyclePref.value === 'onetime' && !p.isOneTime) return false;
      if (p.trafficGb !== null && p.trafficGb < minTraffic.value) return false;
      if (p.actualPriceCny === null) return false;
      if (cyclePref.value === 'monthly' && p.actualPriceCny > maxBudget.value) return false;
      if (cyclePref.value === 'all' && p.billingCycle === '月付' && p.actualPriceCny > maxBudget.value) return false;
      return true;
    });

    if (b.hasPackageTable && matchingPkgs.length === 0) continue;

    const reasons: string[] = [];
    const limits: string[] = [];

    if (b.commercialOrder === 1) reasons.push('本站第一主推（套餐、客户端与历史资料完整度高）');
    else if (b.commercialOrder) reasons.push(`商业展示位 #${b.commercialOrder}`);

    if (matchingPkgs.length > 0) {
      const best = [...matchingPkgs].sort((a, x) => (a.actualPriceCny ?? 9999) - (x.actualPriceCny ?? 9999))[0];
      reasons.push(`匹配套餐「${best.name}」：实际付款 ¥${best.actualPriceCny}（${best.billingCycle} / ${best.trafficText}）`);
    } else {
      limits.push('未提供完整多档套餐表，无法精算多周期付款金额');
    }

    if (b.clientMode.supportsThirdPartySub === true) reasons.push('资料记载支持第三方订阅导入');
    else if (b.clientMode.supportsThirdPartySub === false) limits.push('仅专属客户端登录，不支持 Clash/Shadowrocket 订阅');
    else limits.push('第三方订阅政策未明确');

    if (!b.hasMeasuredSpeedtest) limits.push('暂无 2026-08-11 测速截图记录');

    let score = 0;
    if (b.hasPackageTable) score += 20;
    if (b.hasMeasuredSpeedtest) score += 15;
    if (b.commercialOrder === 1) score += 10;
    else if (b.commercialOrder) score += 5;

    out.push({
      brand: b,
      matchingPkgs: matchingPkgs.slice(0, 3),
      reasons,
      limits,
      score,
    });
  }

  return out.sort((a, b) => b.score - a.score || (a.brand.commercialOrder ?? 99) - (b.brand.commercialOrder ?? 99));
});
</script>

<template>
  <div class="ga-card">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 14px;">
      <div>
        <h3 style="margin: 0;">1. 好用机场选择助手（可解释匹配）</h3>
        <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
          实时读取 29 家在售品牌数据库（自动排除 4 家历史归档品牌），未知字段绝不当作支持。
        </p>
      </div>
      <span class="ga-badge ga-badge--sage">匹配结果：{{ results.length }} 家</span>
    </div>

    <div class="ga-grid-3" style="margin-bottom: 16px;">
      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        月付预算上限（CNY）：¥{{ maxBudget }}
        <input v-model.number="maxBudget" type="range" min="10" max="200" step="5" />
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        计费周期偏好
        <select v-model="cyclePref" class="ga-select">
          <option value="all">全部周期（月付/年付/一次性）</option>
          <option value="monthly">仅按月付费（月付）</option>
          <option value="annual">年付方案（12个月）</option>
          <option value="onetime">一次性不限时流量包</option>
        </select>
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        最低流量需求（GB）
        <input v-model.number="minTraffic" type="number" min="0" max="2000" step="10" class="ga-input" />
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        客户端形式
        <select v-model="requireThirdParty" class="ga-select">
          <option value="any">不限（专属或第三方皆可）</option>
          <option value="yes">必须支持第三方订阅（Clash/小火箭）</option>
          <option value="exclusive">偏好专属客户端登录即用</option>
        </select>
      </label>

      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.84rem; font-weight: 600; padding-top: 18px;">
        <input v-model="requireAiSupport" type="checkbox" />
        需资料明确标注支持 ChatGPT
      </label>

      <label style="display: flex; align-items: center; gap: 8px; font-size: 0.84rem; font-weight: 600; padding-top: 18px;">
        <input v-model="includeMissingTables" type="checkbox" />
        包含缺少完整套餐表的品牌
      </label>
    </div>

    <div v-if="results.length === 0" class="ga-card" style="background: var(--ga-paper); text-align: center;">
      当前条件过于严格，暂无同时满足全部核实条件的品牌。建议放宽月付预算或允许年付/一次性套餐。
    </div>

    <div v-else style="display: grid; gap: 12px;">
      <div v-for="item in results" :key="item.brand.id" class="ga-card" style="background: var(--ga-paper); padding: 16px;">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span v-if="item.brand.commercialOrder === 1" class="ga-badge ga-badge--primary">第一主推</span>
            <span v-else-if="item.brand.commercialOrder" class="ga-badge ga-badge--vendor">商业位 #{{ item.brand.commercialOrder }}</span>
            <a :href="`/brands/${item.brand.slug}/`" style="font-size: 1.08rem; font-weight: 700; color: var(--ga-ink); text-decoration: none;">
              {{ item.brand.name }}
            </a>
            <span class="ga-badge ga-badge--unknown">{{ item.brand.routeType }}</span>
            <span class="ga-badge ga-badge--unknown">{{ item.brand.protocols.join('/') }}</span>
          </div>
          <a :href="`/brands/${item.brand.slug}/`" class="ga-btn ga-btn--secondary" style="padding: 6px 12px; font-size: 0.82rem;">
            查看完整档案 →
          </a>
        </div>

        <div class="ga-grid-2" style="margin-top: 10px; font-size: 0.84rem;">
          <div>
            <strong style="color: #2E4230;">匹配依据：</strong>
            <ul style="margin: 4px 0 0; padding-left: 18px;">
              <li v-for="r in item.reasons" :key="r">{{ r }}</li>
            </ul>
          </div>
          <div>
            <strong style="color: #8C3B22;">已知限制与缺失：</strong>
            <ul v-if="item.limits.length" style="margin: 4px 0 0; padding-left: 18px;">
              <li v-for="l in item.limits" :key="l">{{ l }}</li>
            </ul>
            <p v-else style="margin: 4px 0 0; color: var(--ga-ink-muted);">无额外客户端限制，具体实时表现仍以实际节点为准。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
