<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>

<template>
  <UApp>
    <main class="flex min-h-screen items-center justify-center px-6">
      <div class="max-w-md text-center">
        <p class="text-sm font-semibold text-primary">
          {{ error.statusCode }}
        </p>
        <h1 class="mt-3 text-3xl font-semibold text-highlighted">
          {{ error.statusCode === 404 ? 'Album not found' : 'Something went off course' }}
        </h1>
        <p class="mt-3 text-muted">
          {{ error.statusMessage }}
        </p>
        <UButton
          to="/"
          label="Return to albums"
          icon="i-lucide-arrow-left"
          class="mt-7"
        />
      </div>
    </main>
  </UApp>
</template>
