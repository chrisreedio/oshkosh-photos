<script setup lang="ts">
const colorMode = useColorMode()

const isDark = computed({
  get: () => colorMode.value === 'dark',
  set: () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
  }
})
</script>

<template>
  <ClientOnly>
    <UButton
      :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'"
      color="neutral"
      variant="ghost"
      :aria-label="isDark ? 'Use light theme' : 'Use dark theme'"
      @click="isDark = !isDark"
    />
    <template #fallback>
      <UButton
        icon="i-lucide-sun"
        color="neutral"
        variant="ghost"
        aria-label="Change color theme"
      />
    </template>
  </ClientOnly>
</template>
