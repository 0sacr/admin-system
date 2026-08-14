<template>
  <TargetCursor :spin-duration="2" :hide-default-cursor="true" :parallax-on="true" />
  <router-view v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<script setup lang="ts">
import TargetCursor from '@/components/TargetCursor.vue'
</script>
