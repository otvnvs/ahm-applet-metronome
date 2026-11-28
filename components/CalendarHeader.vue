<template>
  <header class="view-header">
    <button class="back-btn" @click="$emit('back')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>
    <h1 class="view-title">Calendar</h1>
  </header>
</template>

<script setup>
defineEmits(['back'])
</script>

<style scoped>
.view-header {
  display: flex;
  align-items: center;
  padding: 40px 24px 16px 24px;
  border-bottom: 1px solid #16161a;
}
.back-btn {
  background: none;
  border: none;
  color: #8e8e93;
  cursor: pointer;
  padding: 0;
  margin-right: 16px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
}
.back-btn svg {
  width: 20px;
  height: 20px;
}
.view-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #f3f4f6;
}
</style>

