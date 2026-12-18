<template>
  <div class="skeleton-loader" v-if="loading">
    <slot>
      <div class="skeleton-content">
        <div class="skeleton-row">
          <div class="skeleton-rectangle rectangle-320"></div>
          <div class="skeleton-rectangle rectangle-120"></div>
          <div class="skeleton-rectangle rectangle-80"></div>
        </div>
        <div class="skeleton-row">
          <div class="skeleton-rectangle rectangle-200"></div>
          <div class="skeleton-rectangle rectangle-100"></div>
        </div>
        <div class="skeleton-row">
          <div class="skeleton-rectangle rectangle-400"></div>
        </div>
        <div class="skeleton-row">
          <div class="skeleton-rectangle rectangle-160"></div>
          <div class="skeleton-rectangle rectangle-160"></div>
        </div>
      </div>
    </slot>
  </div>
  <slot v-else />
</template>

<script setup>
const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.skeleton-loader {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.skeleton-content {
  background: #f0f0f0;
  min-height: 120px;
  border-radius: 4px;
}

.skeleton-row {
  display: flex;
  margin: 4px 0;
}

.skeleton-rectangle {
  width: 100%;
  height: 16px;
  background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
  border-radius: 4px;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.rectangle-320 {
  width: 320px;
}

.rectangle-120 {
  width: 120px;
}

.rectangle-80 {
  width: 80px;
}

.rectangle-200 {
  width: 200px;
}

.rectangle-100 {
  width: 100px;
}

.rectangle-400 {
  width: 400px;
}

.rectangle-160 {
  width: 160px;
}
</style>