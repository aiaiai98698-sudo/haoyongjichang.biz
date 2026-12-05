<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  status: string;
}>();

const badgeClass = computed(() => {
  const s = props.status;
  if (/Measured/i.test(s)) return 'ga-badge--measured';
  if (/Vendor|User Provided/i.test(s)) return 'ga-badge--vendor';
  if (/Historical/i.test(s)) return 'ga-badge--historical';
  if (/Partial/i.test(s)) return 'ga-badge--sage';
  return 'ga-badge--unknown';
});
</script>

<template>
  <span class="ga-badge" :class="badgeClass">{{ status }}</span>
</template>
