<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const sidebarOpen = ref(false)

const links = [{
  label: 'Overview',
  icon: 'i-lucide-layout-dashboard',
  to: '/admin',
  exact: true,
  onSelect: () => {
    sidebarOpen.value = false
  }
}, {
  label: 'Albums',
  icon: 'i-lucide-images',
  to: '/admin/albums',
  onSelect: () => {
    sidebarOpen.value = false
  }
}, {
  label: 'Photos',
  icon: 'i-lucide-camera',
  to: '/admin/photos',
  onSelect: () => {
    sidebarOpen.value = false
  }
}, {
  label: 'Uploads',
  icon: 'i-lucide-cloud-upload',
  to: '/admin/uploads',
  onSelect: () => {
    sidebarOpen.value = false
  }
}, {
  label: 'Tags',
  icon: 'i-lucide-tags',
  to: '/admin/tags',
  onSelect: () => {
    sidebarOpen.value = false
  }
}] satisfies NavigationMenuItem[]
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="admin-sidebar"
      v-model:open="sidebarOpen"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <div class="flex min-w-0 items-center gap-2 px-1">
          <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-inverted">
            <UIcon
              name="i-lucide-plane"
              class="size-4"
            />
          </span>
          <span
            v-if="!collapsed"
            class="truncate font-semibold"
          >Oshkosh Gallery</span>
        </div>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links"
          orientation="vertical"
          tooltip
          popover
          data-testid="admin-navigation"
        />
      </template>

      <template #footer="{ collapsed }">
        <UButton
          to="/"
          icon="i-lucide-arrow-left"
          label="View public gallery"
          color="neutral"
          variant="ghost"
          :square="collapsed"
          :ui="{ label: collapsed ? 'hidden' : '' }"
          block
        />
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
