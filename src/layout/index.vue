<template>
  <div class="layout">
    <Sidebar />
    <div class="layout-main">
      <Header />
      <main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
</script>

<style scoped lang="scss">
.layout {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}
.layout-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.layout-content {
  flex: 1;
  overflow-y: auto;
  background: var(--bg-base);
  padding: 24px 32px;
}
</style>
