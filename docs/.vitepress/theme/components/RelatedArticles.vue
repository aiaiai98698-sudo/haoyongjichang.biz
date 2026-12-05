<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vitepress';
import relationsMap from '../../../data/site_relations.json';

interface RelatedItem {
  url: string;
  title: string;
  reason: string;
  relationType: string;
}

interface RouteRelation {
  url: string;
  title: string;
  level: string;
  parentPillar: string;
  parentTopic: string | null;
  children?: string[];
  related: RelatedItem[];
}

const route = useRoute();

const normalizedPath = computed(() => {
  let p = (route.path || '/').replace(/\.html$/, '');
  if (!p.startsWith('/')) p = '/' + p;
  if (p !== '/' && !p.endsWith('/')) p += '/';
  return p;
});

const entry = computed<RouteRelation | null>(() => {
  const path = normalizedPath.value;
  if (path === '/' || path === '/search/' || path.startsWith('/reports/')) {
    return null;
  }
  const map = relationsMap as Record<string, RouteRelation>;
  return map[path] || null;
});
</script>

<template>
  <aside
    v-if="entry && entry.related && entry.related.length > 0"
    class="ga-related-box"
    aria-label="相关专题与知识关联"
  >
    <div class="ga-related-header">
      <div>
        <span class="ga-related-kicker">专题图谱与延伸路径</span>
        <h2 class="ga-related-heading">下一步推荐阅读与关联实体</h2>
      </div>
      <div class="ga-related-parents">
        <a v-if="entry.parentPillar && entry.parentPillar !== entry.url" :href="entry.parentPillar" class="ga-parent-pill">
          所属一级枢纽 ↑
        </a>
        <a
          v-if="entry.parentTopic && entry.parentTopic !== entry.parentPillar && entry.parentTopic !== entry.url"
          :href="entry.parentTopic"
          class="ga-parent-pill"
        >
          上级二级专题 ↑
        </a>
      </div>
    </div>

    <div class="ga-related-grid">
      <a
        v-for="item in entry.related"
        :key="item.url"
        :href="item.url"
        class="ga-related-item"
      >
        <span class="ga-related-type">{{ item.relationType }}</span>
        <strong class="ga-related-title">{{ item.title }}</strong>
        <span class="ga-related-reason">{{ item.reason }}</span>
      </a>
    </div>
  </aside>
</template>
