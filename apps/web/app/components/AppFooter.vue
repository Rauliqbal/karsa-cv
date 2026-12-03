<template>
  <footer class="border-t border-[#e6e8e0] bg-[#fafaf6] dark:border-[#2a3732] dark:bg-[#101815]">
    <div class="mx-auto flex min-h-[76px] w-full max-w-[1208px] flex-wrap items-center justify-between gap-x-5 gap-y-3 px-6 py-5 text-xs text-[#55605b] dark:text-[#b5c0ba]">
      <NuxtLink to="/" class="inline-flex items-center"><AppLogo class="h-6 w-auto" /></NuxtLink>
      <span class="max-sm:order-3 max-sm:basis-full">CV Generator untuk pejuang karier Indonesia</span>
      <span>&copy; {{ new Date().getFullYear() }} Karsa</span>
    </div>
  </footer>
</template>
