<script setup lang="ts">
import type { ApiResponse, PublicAlbum } from '#shared/schemas/domain'
import { formatAlbumDateRange } from '#shared/utils/album'

definePageMeta({ layout: 'public' })

const { data, error, status } = await useFetch<ApiResponse<PublicAlbum[]>>('/api/public/albums')
const albums = computed(() => data.value?.ok ? data.value.data : [])

useSeoMeta({
  title: 'Albums',
  description: 'Browse aviation photography albums from EAA AirVenture Oshkosh.'
})
</script>

<template>
  <div>
    <section class="aviation-grid border-b border-default">
      <UContainer class="py-20 sm:py-28">
        <UBadge
          label="Aviation photography"
          icon="i-lucide-plane"
          color="primary"
          variant="subtle"
        />
        <h1 class="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-highlighted sm:text-6xl">
          Stories from the sky,<br class="hidden sm:block"> captured in Oshkosh.
        </h1>
        <p class="mt-6 max-w-2xl text-lg leading-8 text-muted">
          A growing collection of aviation photography, beginning with EAA AirVenture Oshkosh 2026.
        </p>
      </UContainer>
    </section>

    <UContainer class="py-12 sm:py-16">
      <div class="mb-8 flex items-end justify-between gap-4">
        <div>
          <p class="text-sm font-medium text-primary">
            Collections
          </p>
          <h2 class="mt-1 text-2xl font-semibold text-highlighted">
            Featured albums
          </h2>
        </div>
        <span class="text-sm text-muted">{{ albums.length }} {{ albums.length === 1 ? 'album' : 'albums' }}</span>
      </div>

      <div
        v-if="status === 'pending'"
        class="grid gap-6 md:grid-cols-2"
      >
        <USkeleton class="h-72 rounded-xl" />
      </div>

      <UAlert
        v-else-if="error || !data?.ok"
        icon="i-lucide-triangle-alert"
        color="error"
        title="Albums are temporarily unavailable"
        description="Check that the local D1 migration and seed have been applied."
      />

      <div
        v-else
        class="grid gap-6 md:grid-cols-2"
      >
        <NuxtLink
          v-for="album in albums"
          :key="album.slug"
          :to="`/albums/${album.slug}`"
          class="group overflow-hidden rounded-xl border border-default bg-default shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          data-testid="album-card"
        >
          <div class="aviation-grid flex h-48 items-center justify-center border-b border-default bg-elevated/30">
            <UIcon
              name="i-lucide-plane-takeoff"
              class="size-14 text-primary/70 transition group-hover:scale-105"
            />
          </div>
          <div class="p-6">
            <div class="flex items-start justify-between gap-4">
              <div>
                <h3 class="text-xl font-semibold text-highlighted">{{ album.title }}</h3>
                <p class="mt-2 text-sm text-muted">
                  {{ formatAlbumDateRange(album.startsOn, album.endsOn) }} · {{ album.location }}
                </p>
              </div>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="mt-1 size-5 shrink-0 text-muted transition group-hover:text-primary"
              />
            </div>
          </div>
        </NuxtLink>
      </div>
    </UContainer>
  </div>
</template>
