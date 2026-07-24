<script setup lang="ts">
definePageMeta({ layout: 'admin' })
useSeoMeta({ title: 'Admin overview' })

const sections = [
  { label: 'Albums', icon: 'i-lucide-images', to: '/admin/albums', description: 'Manage collections and publishing.' },
  { label: 'Photos', icon: 'i-lucide-camera', to: '/admin/photos', description: 'Review and organize photography.' },
  { label: 'Uploads', icon: 'i-lucide-cloud-upload', to: '/admin/uploads', description: 'Track incoming photo batches.' },
  { label: 'Tags', icon: 'i-lucide-tags', to: '/admin/tags', description: 'Maintain names and aliases.' }
]
</script>

<template>
  <UDashboardPanel id="admin-overview">
    <template #header>
      <UDashboardNavbar title="Overview">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <ColorModeButton />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div>
        <p class="text-sm font-medium text-primary">
          Private workspace
        </p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight text-highlighted">
          Gallery administration
        </h1>
        <p class="mt-3 max-w-2xl text-muted">
          The foundation is ready for album management, uploads, photo review, and tagging workflows.
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="section in sections"
          :key="section.label"
          :to="section.to"
          class="rounded-xl border border-default bg-default p-5 transition hover:border-primary/50 hover:shadow-sm"
        >
          <UIcon
            :name="section.icon"
            class="size-6 text-primary"
          />
          <h2 class="mt-5 font-semibold text-highlighted">{{ section.label }}</h2>
          <p class="mt-1 text-sm leading-6 text-muted">{{ section.description }}</p>
        </NuxtLink>
      </div>

      <UAlert
        icon="i-lucide-shield-check"
        color="success"
        variant="subtle"
        title="Protected by Cloudflare Access"
        description="Production access requires an approved identity, and every admin request is independently verified by the application."
      />
    </template>
  </UDashboardPanel>
</template>
