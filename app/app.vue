<script setup lang="ts">
const colorMode = useColorMode()

const themeColor = computed(() => colorMode.value === 'dark' ? '#0f172a' : '#ffffff')

useHead({
  htmlAttrs: { lang: 'en' },
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: themeColor }
  ]
})

useSeoMeta({
  titleTemplate: title => title ? `${title} · Oshkosh Gallery` : 'Oshkosh Gallery',
  description: 'A public collection of aviation photography from EAA AirVenture Oshkosh.'
})
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
