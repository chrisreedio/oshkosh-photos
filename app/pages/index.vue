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
    <section class="relative overflow-hidden border-b border-white/10 bg-slate-950">
      <img
        src="/images/airshow-hero.jpg"
        alt=""
        width="1800"
        height="1013"
        fetchpriority="high"
        decoding="async"
        class="absolute inset-0 size-full object-cover object-[58%_56%]"
      >
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0"
      >
        <div class="absolute inset-0 bg-slate-950/60 sm:bg-slate-950/35" />
        <div class="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,6,23,0.95)_0%,rgba(2,6,23,0.82)_38%,rgba(2,6,23,0.3)_72%,rgba(2,6,23,0.4)_100%)]" />
        <div class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/55 to-transparent" />
      </div>

      <UContainer class="relative py-20 sm:py-24">
        <UBadge
          label="Aviation photography"
          icon="i-lucide-plane"
          color="primary"
          variant="subtle"
          class="border-white/15 bg-white/10 text-sky-100"
        />
        <h1 class="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
          Stories from the sky,<br class="hidden sm:block"> captured in Oshkosh.
        </h1>
        <p class="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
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
        class="grid gap-6"
      >
        <USkeleton class="h-96 rounded-2xl" />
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
        class="grid gap-6"
      >
        <NuxtLink
          v-for="album in albums"
          :key="album.slug"
          :to="`/albums/${album.slug}`"
          class="group grid min-h-80 overflow-hidden rounded-2xl border border-default bg-default shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]"
          data-testid="album-card"
        >
          <div class="album-flight-path relative min-h-64 overflow-hidden bg-slate-950 p-7 text-white sm:min-h-80 sm:p-10 lg:min-h-96">
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_72%_38%,rgba(14,165,233,0.24),transparent_38%),linear-gradient(135deg,rgba(14,165,233,0.12),transparent_55%)]" />
            <div class="absolute -right-20 -top-44 size-96 rounded-full border border-sky-300/10" />
            <div class="absolute -right-8 -top-32 size-72 rounded-full border border-sky-300/10" />
            <div class="absolute right-6 top-8 size-44 rounded-full border border-dashed border-sky-300/20 sm:right-14 sm:top-12 sm:size-56" />
            <div class="absolute right-18 top-31 h-px w-28 -rotate-18 bg-gradient-to-r from-transparent via-sky-300/50 to-transparent sm:right-30 sm:top-38 sm:w-40" />

            <div class="relative flex h-full min-h-50 flex-col justify-between sm:min-h-60 lg:min-h-76">
              <div class="flex items-center justify-between gap-4">
                <div class="flex items-center gap-3 text-xs font-medium tracking-[0.2em] text-sky-200 uppercase">
                  <span class="inline-block size-2 rounded-full bg-sky-400 shadow-[0_0_16px_rgba(56,189,248,0.85)]" />
                  KOSH · Wisconsin
                </div>
                <UIcon
                  name="i-lucide-plane"
                  class="size-7 rotate-[-18deg] text-sky-300 transition duration-500 group-hover:translate-x-2 group-hover:-translate-y-1"
                />
              </div>

              <div>
                <p class="text-sm font-medium tracking-[0.22em] text-sky-300 uppercase">
                  EAA AirVenture
                </p>
                <p class="mt-1 text-[clamp(4.5rem,14vw,9rem)] leading-[0.8] font-bold tracking-[-0.07em] text-white/95">
                  2026
                </p>
              </div>
            </div>
          </div>

          <div class="flex flex-col p-7 sm:p-9">
            <div class="flex items-center justify-between gap-4">
              <UBadge
                :label="formatAlbumDateRange(album.startsOn, album.endsOn)"
                icon="i-lucide-calendar-days"
                color="primary"
                variant="subtle"
              />
              <span class="text-xs font-medium tracking-wide text-muted uppercase">
                {{ album.photoCount === 0 ? 'Gallery preview' : `${album.photoCount} photos` }}
              </span>
            </div>

            <div class="my-auto py-8">
              <p class="mb-3 text-xs font-medium tracking-[0.18em] text-primary uppercase">
                Featured collection
              </p>
              <h3 class="text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">
                {{ album.title }}
              </h3>
              <p
                v-if="album.description"
                class="mt-4 line-clamp-3 leading-7 text-muted"
              >
                {{ album.description }}
              </p>
              <p class="mt-4 text-sm text-muted">
                {{ formatAlbumDateRange(album.startsOn, album.endsOn) }} · {{ album.location }}
              </p>
            </div>

            <div class="flex items-center justify-between border-t border-default pt-5">
              <span class="flex items-center gap-2 text-sm text-muted">
                <UIcon
                  name="i-lucide-map-pin"
                  class="size-4 text-primary"
                />
                {{ album.location }}
              </span>
              <span class="flex items-center gap-2 text-sm font-medium text-highlighted transition group-hover:text-primary">
                View album
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </UContainer>
  </div>
</template>
