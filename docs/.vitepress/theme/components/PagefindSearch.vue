<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = defineProps<{
  modal?: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const query = ref('');
const results = ref<any[]>([]);
const loading = ref(false);
const errorMsg = ref('');
let pagefindApi: any = null;

async function ensurePagefind() {
  if (pagefindApi) return pagefindApi;
  try {
    const pfUrl = '/pagefind/pagefind.js';
    pagefindApi = await import(/* @vite-ignore */ pfUrl);
    await pagefindApi.init();
    return pagefindApi;
  } catch {
    errorMsg.value = 'Pagefind 全文索引仅在静态构建预览（npm run build && npm run preview）下可用；您仍可前往 /brands/ 或 /tools/ 进行实时数据筛选。';
    return null;
  }
}

async function runSearch() {
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    return;
  }
  loading.value = true;
  errorMsg.value = '';
  const pf = await ensurePagefind();
  if (!pf) {
    loading.value = false;
    return;
  }
  try {
    const search = await pf.search(q);
    const items = await Promise.all(search.results.slice(0, 12).map((r: any) => r.data()));
    results.value = items;
  } catch {
    errorMsg.value = '检索索引时发生异常，请刷新或访问 /search/。';
  } finally {
    loading.value = false;
  }
}

watch(query, () => {
  runSearch();
});

onMounted(() => {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    if (qParam) {
      query.value = qParam;
    }
  }
});
</script>

<template>
  <div
    :style="modal ? {
      position: 'fixed',
      inset: '0',
      zIndex: 999,
      background: 'rgba(37, 43, 40, 0.58)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      padding: '60px 16px 24px',
      overflowY: 'auto',
    } : {}"
    @click.self="modal && emit('close')"
  >
    <div
      class="ga-card"
      :style="modal ? { width: '100%', maxWidth: '720px', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' } : {}"
    >
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 12px;">
        <strong style="font-size: 1.05rem;">全站索引搜索（Pagefind）</strong>
        <button v-if="modal" type="button" class="ga-btn ga-btn--secondary" style="padding: 4px 10px; font-size: 0.82rem;" @click="emit('close')">
          关闭 ESC
        </button>
      </div>

      <input
        v-model="query"
        type="search"
        autofocus
        placeholder="输入品牌名、套餐、客户端或问题，例如：光速云、147、Clash Verge Rev、IEPL..."
        class="ga-input"
        style="width: 100%; margin-bottom: 12px;"
      />

      <div v-if="errorMsg" style="font-size: 0.84rem; color: #9F4629; margin-bottom: 10px;">
        {{ errorMsg }}
      </div>
      <div v-else-if="loading" style="font-size: 0.86rem; color: var(--ga-ink-muted);">正在检索全站静态索引...</div>
      <div v-else-if="query && results.length === 0" style="font-size: 0.86rem; color: var(--ga-ink-muted);">
        未检索到匹配条目，可尝试更换关键词或前往 <a href="/brands/">33家品牌库</a>。
      </div>

      <div v-if="results.length > 0" style="display: grid; gap: 10px; max-height: 440px; overflow-y: auto;">
        <a
          v-for="item in results"
          :key="item.url"
          :href="item.url"
          class="ga-card"
          style="background: var(--ga-paper); padding: 12px 14px; text-decoration: none; display: block;"
          @click="modal && emit('close')"
        >
          <div style="font-weight: 700; color: var(--ga-ink); margin-bottom: 4px;">
            {{ item.meta?.title || item.url }}
          </div>
          <div style="font-size: 0.82rem; color: var(--ga-ink-muted);" v-html="item.excerpt"></div>
        </a>
      </div>
    </div>
  </div>
</template>
