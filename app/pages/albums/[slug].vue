<script setup lang="ts">
import type { ApiResponse, PublicAlbum } from '#shared/schemas/domain'
import { formatAlbumDateRange } from '#shared/utils/album'

definePageMeta({ layout: 'public' })

const route = useRoute()
const slug = route.params.slug as string
const { data, error } = await useFetch<ApiResponse<PublicAlbum>>(`/api/public/albums/${encodeURIComponent(slug)}`)

if (error.value || !data.value?.ok) {
  throw createError({
    statusCode: error.value?.statusCode ?? 404,
    statusMessage: 'Album not found'
  })
}

const album = computed(() => data.value!.ok ? data.value!.data : null)

useSeoMeta({
  title: () => album.value?.title,
  description: () => album.value?.description ?? undefined
})
</script>

<template>
  <div v-if="album">
    <section class="aviation-grid border-b border-default">
      <UContainer class="py-14 sm:py-20">
        <UButton
          to="/"
          label="All albums"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          class="-ml-2"
        />
        <div class="mt-8 max-w-3xl">
          <UBadge
            label="Album"
            color="primary"
            variant="subtle"
          />
          <h1 class="mt-4 text-4xl font-semibold tracking-tight text-highlighted sm:text-5xl">
            {{ album.title }}
          </h1>
          <p class="mt-5 text-lg text-muted">
            {{ album.description }}
          </p>
          <div class="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            <span class="flex items-center gap-2">
              <UIcon
                name="i-lucide-calendar-days"
                class="size-4 text-primary"
              />
              {{ formatAlbumDateRange(album.startsOn, album.endsOn) }}
            </span>
            <span class="flex items-center gap-2">
              <UIcon
                name="i-lucide-map-pin"
                class="size-4 text-primary"
              />
              {{ album.location }}
            </span>
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="py-12 sm:py-16">
      <div
        class="rounded-xl border border-dashed border-default bg-elevated/20 px-6 py-20 text-center"
        data-testid="empty-gallery"
      >
        <span class="mx-auto flex size-12 items-center justify-center rounded-full bg-elevated">
          <UIcon
            name="i-lucide-images"
            class="size-6 text-muted"
          />
        </span>
        <h2 class="mt-4 text-lg font-semibold text-highlighted">
          Photos are coming soon
        </h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          This album is ready. The first curated AirVenture photographs will appear here after import.
        </p>
      </div>
    </UContainer>
  </div>
</template>
