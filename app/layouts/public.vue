<script setup lang="ts">
const mobileOpen = ref(false)
</script>

<template>
  <div class="min-h-screen">
    <header class="sticky top-0 z-40 border-b border-default bg-default/85 backdrop-blur">
      <UContainer class="flex h-16 items-center justify-between">
        <SiteMark />

        <nav
          class="hidden items-center gap-1 sm:flex"
          aria-label="Primary navigation"
          data-testid="desktop-navigation"
        >
          <UButton
            to="/"
            label="Albums"
            color="neutral"
            variant="ghost"
          />
          <UButton
            to="/admin"
            label="Admin"
            color="neutral"
            variant="ghost"
          />
          <ColorModeButton />
        </nav>

        <div class="flex items-center gap-1 sm:hidden">
          <ColorModeButton />
          <ClientOnly>
            <UButton
              icon="i-lucide-menu"
              color="neutral"
              variant="ghost"
              aria-label="Open navigation"
              data-testid="mobile-navigation-toggle"
              @click="mobileOpen = !mobileOpen"
            />
          </ClientOnly>
        </div>
      </UContainer>

      <nav
        v-if="mobileOpen"
        class="border-t border-default px-4 py-3 sm:hidden"
        aria-label="Mobile navigation"
        data-testid="mobile-navigation"
      >
        <UButton
          to="/"
          label="Albums"
          color="neutral"
          variant="ghost"
          block
          @click="mobileOpen = false"
        />
        <UButton
          to="/admin"
          label="Admin"
          color="neutral"
          variant="ghost"
          block
          @click="mobileOpen = false"
        />
      </nav>
    </header>

    <main>
      <slot />
    </main>

    <footer class="border-t border-default py-8">
      <UContainer class="flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <span>Oshkosh Gallery</span>
        <span>Aviation photography from Oshkosh, Wisconsin</span>
      </UContainer>
    </footer>
  </div>
</template>
