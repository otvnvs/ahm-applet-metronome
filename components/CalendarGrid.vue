<template>
  <div class="calendar-grid">
    <span v-for="day in days" :key="day" class="grid-label">
      {{ day }}
    </span>
    <div 
      v-for="date in dates" 
      :key="date" 
      class="grid-cell" 
      :class="{ 'today': date === currentDay }"
    >
      <span class="cell-number">{{ date }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  days: { type: Array, required: true },
  dates: { type: Array, required: true },
  currentDay: { type: Number, default: 30 }
})
</script>

<style scoped>
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 12px 8px;
  text-align: center;
}
.grid-label {
  font-size: 11px;
  font-weight: 500;
  color: #48484a;
  text-transform: uppercase;
  padding-bottom: 8px;
}
.grid-cell {
  background-color: #16161a;
  border: 1px solid #242429;
  border-radius: 10px;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #f3f4f6;
}
.cell-number {
  font-size: 13px;
}
.today {
  background-color: #30d158;
  border-color: #30d158;
  color: #000000;
  font-weight: bold;
}
</style>

