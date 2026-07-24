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
    <section class="aviation-grid relative overflow-hidden border-b border-default">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0"
      >
        <div class="absolute inset-y-0 right-0 w-2/3 bg-gradient-to-l from-sky-500/8 via-sky-500/3 to-transparent" />
        <div class="absolute -right-24 top-1/2 hidden size-[38rem] -translate-y-1/2 rounded-full border border-primary/10 lg:block" />
        <div class="absolute right-12 top-1/2 hidden size-[27rem] -translate-y-1/2 rounded-full border border-dashed border-primary/15 lg:block" />
        <div class="absolute right-[19%] -top-20 hidden h-[135%] w-px rotate-18 bg-gradient-to-b from-transparent via-primary/15 to-transparent lg:block" />

        <div class="absolute right-[7%] top-1/2 hidden w-80 -translate-y-1/2 lg:block xl:right-[11%]">
          <div class="mb-2 flex items-center justify-between text-[0.65rem] font-medium tracking-[0.22em] text-primary/55 uppercase">
            <span>KOSH</span>
            <span>43°59′ N · 88°33′ W</span>
          </div>
          <div class="relative flex h-48 items-center justify-center border-y border-primary/10">
            <span class="absolute left-2 top-3 text-[8rem] leading-none font-bold tracking-[-0.08em] text-primary/5">
              26
            </span>
            <UIcon
              name="i-lucide-plane-takeoff"
              class="relative size-30 text-primary/16"
            />
            <span class="absolute bottom-3 right-2 text-[0.65rem] font-medium tracking-[0.24em] text-primary/45 uppercase">
              AirVenture
            </span>
          </div>
          <div class="mt-2 flex items-center gap-3">
            <span class="size-1.5 rounded-full bg-primary/55" />
            <span class="h-px flex-1 bg-gradient-to-r from-primary/35 to-transparent" />
            <span class="text-[0.6rem] tracking-[0.2em] text-primary/45 uppercase">Oshkosh, WI</span>
          </div>
        </div>

        <UIcon
          name="i-lucide-plane-takeoff"
          class="absolute right-5 top-10 size-24 text-primary/8 lg:hidden"
        />
      </div>

      <UContainer class="relative py-20 sm:py-24">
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
