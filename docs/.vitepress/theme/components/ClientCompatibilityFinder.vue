<script setup lang="ts">
import { computed, ref } from 'vue';
import clientsData from '../../../data/clients.json';

const platform = ref('all');
const category = ref('all');
const protocol = ref('all');

const platforms = ['Windows', 'Android', 'iOS', 'macOS', 'Linux', 'OpenWrt', 'HarmonyOS', 'NAS'];

const filtered = computed(() => {
  return (clientsData as any[]).filter((c) => {
    if (platform.value !== 'all') {
      const hit = c.platforms.some((p: string) => p.toLowerCase().includes(platform.value.toLowerCase()));
      if (!hit) return false;
    }
    if (category.value !== 'all' && c.category !== category.value) return false;
    if (protocol.value !== 'all') {
      const pHit = c.protocols.some((p: string) => p.toLowerCase().includes(protocol.value.toLowerCase()));
      if (!pHit) return false;
    }
    return true;
  });
});
</script>

<template>
  <div class="ga-card">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 12px;">
      <div>
        <h3 style="margin: 0;">5. 客户端兼容性查询（GUI / 内核 / 软路由 / 专属端）</h3>
        <p style="margin: 4px 0 0; font-size: 0.86rem; color: var(--ga-ink-muted);">
          注意：客户端支持某协议不代表某机场必然提供第三方订阅链接（部分机场仅支持专属客户端登录）。
        </p>
      </div>
      <span class="ga-badge ga-badge--sage">匹配客户端：{{ filtered.length }}</span>
    </div>

    <div class="ga-grid-3" style="margin-bottom: 16px;">
      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        操作系统 / 平台
        <select v-model="platform" class="ga-select">
          <option value="all">全部平台</option>
          <option v-for="os in platforms" :key="os" :value="os">{{ os }}</option>
        </select>
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        软件分类
        <select v-model="category" class="ga-select">
          <option value="all">全部类型</option>
          <option value="GUI">第三方 GUI 客户端</option>
          <option value="Core">原生核心 / 官方端</option>
          <option value="RouterPlugin">OpenWrt / 软路由插件</option>
          <option value="Exclusive">机场专属客户端</option>
        </select>
      </label>

      <label style="display: grid; gap: 4px; font-size: 0.84rem; font-weight: 600;">
        协议筛选
        <select v-model="protocol" class="ga-select">
          <option value="all">全部协议</option>
          <option value="VLESS">VLESS</option>
          <option value="Shadowsocks">Shadowsocks</option>
          <option value="Trojan">Trojan</option>
          <option value="VMess">VMess</option>
          <option value="Hysteria">Hysteria 2</option>
        </select>
      </label>
    </div>

    <div class="ga-grid-2">
      <div v-for="c in filtered" :key="c.id" class="ga-card" style="background: var(--ga-paper); padding: 15px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div>
            <a v-if="c.isPriority" :href="`/clients/${c.slug}/`" style="font-size: 1.02rem; font-weight: 700; color: var(--ga-ink);">
              {{ c.name }}
            </a>
            <strong v-else style="font-size: 1.02rem;">{{ c.name }}</strong>
          </div>
          <div style="display: flex; gap: 6px;">
            <span v-if="c.isPriority" class="ga-badge ga-badge--primary">重点详解</span>
            <span class="ga-badge ga-badge--unknown">{{ c.category }}</span>
          </div>
        </div>
        <div style="font-size: 0.82rem; color: var(--ga-ink-muted); margin-top: 6px;">
          内核：<span class="ga-mono">{{ c.core }}</span>｜平台：{{ c.platforms.join(' / ') }}
        </div>
        <p style="font-size: 0.86rem; margin: 8px 0; line-height: 1.55;">{{ c.summary }}</p>
        <div style="font-size: 0.78rem; color: var(--ga-ink-muted);">
          订阅格式：{{ c.subscriptionFormats.join('、') }}｜费用：{{ c.pricing }}
        </div>
        <div v-if="c.warning" style="margin-top: 8px; font-size: 0.8rem; color: #9F4629; font-weight: 600;">
          ⚠ {{ c.warning }}
        </div>
        <div v-if="c.officialUrl || c.isPriority" style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap; font-size: 0.82rem;">
          <a v-if="c.isPriority" :href="`/clients/${c.slug}/`" style="color: var(--ga-accent); font-weight: 600;">查看详情教程 →</a>
          <a v-if="c.officialUrl" :href="c.officialUrl" target="_blank" rel="nofollow noopener" style="color: var(--ga-ink-muted);">官方来源 ↗</a>
        </div>
      </div>
    </div>
  </div>
</template>
