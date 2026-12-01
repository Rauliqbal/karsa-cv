<script setup lang="ts">
const props = defineProps<{ mode: 'signIn' | 'signUp' }>()
const auth = useAppAuth()
const busy = ref(false)
const name = ref('')
const email = ref('')
const password = ref('')
const isSignUp = computed(() => props.mode === 'signUp')

const submit = async () => {
  if (!email.value) return
  busy.value = true
  await auth.signInDemo({
    id: 'demo_user',
    name: name.value || email.value.split('@')[0] || 'Demo User',
    email: email.value
  })
  busy.value = false
}
</script>

<template>
  <div>
    <UAlert
      color="primary"
      variant="subtle"
      title="Mode demo"
      description="Clerk belum dikonfigurasi. Masuk dengan data apa saja untuk mencoba aplikasi; data disimpan di SQLite lokal."
      class="mb-5 rounded-2xl"
    />

    <UButton
      color="neutral"
      variant="outline"
      size="lg"
      block
      class="h-14 rounded-2xl text-base font-semibold"
      icon="i-simple-icons-github"
      @click="auth.signInDemo({ id: 'demo_user', name: 'GitHub User', email: 'github@demo.local' })"
    >
      Lanjut dengan GitHub (demo)
    </UButton>

    <div class="my-6 flex items-center gap-3">
      <USeparator class="flex-1" />
      <span class="text-sm text-ink-subtle">atau</span>
      <USeparator class="flex-1" />
    </div>

    <form
      class="space-y-4"
      @submit.prevent="submit"
    >
      <UFormField
        v-if="isSignUp"
        label="Nama"
        class="w-full"
      >
        <UInput
          v-model="name"
          size="lg"
          placeholder="Maya Putri"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Email"
        class="w-full"
      >
        <UInput
          v-model="email"
          size="lg"
          type="email"
          placeholder="maya@contoh.com"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Password"
        class="w-full"
      >
        <UInput
          v-model="password"
          size="lg"
          type="password"
          placeholder="Password apa saja"
          class="w-full"
        />
      </UFormField>
      <UButton
        type="submit"
        color="primary"
        size="lg"
        block
        :loading="busy"
        class="h-14 rounded-2xl text-base font-semibold"
      >
        {{ isSignUp ? 'Buat akun demo' : 'Masuk demo' }}
      </UButton>
    </form>
  </div>
</template>
