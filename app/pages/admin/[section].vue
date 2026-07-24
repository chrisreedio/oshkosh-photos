<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const route = useRoute()
const section = computed(() => {
  const value = String(route.params.section)
  return value.charAt(0).toUpperCase() + value.slice(1)
})

useSeoMeta({ title: section })
</script>

<template>
  <UDashboardPanel id="admin-section">
    <template #header>
      <UDashboardNavbar :title="section">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <ColorModeButton />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-default bg-elevated/20 p-8 text-center">
        <div>
          <UIcon
            name="i-lucide-construction"
            class="mx-auto size-8 text-primary"
          />
          <h1 class="mt-4 text-xl font-semibold text-highlighted">
            {{ section }}
          </h1>
          <p class="mt-2 text-sm text-muted">
            This workflow is planned for a later checkpoint.
          </p>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
