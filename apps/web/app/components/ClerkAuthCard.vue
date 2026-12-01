<script setup lang="ts">
import { useClerk, useSignIn, useSignUp } from '@clerk/nuxt/composables'

type Mode = 'signIn' | 'signUp'

const props = defineProps<{ mode: Mode }>()

const route = useRoute()
const { signIn, isLoaded: signInLoaded } = useSignIn()
const { signUp, isLoaded: signUpLoaded } = useSignUp()
const clerk = useClerk()

const username = ref('')
const email = ref('')
const password = ref('')
const firstName = ref('')
const lastName = ref('')
const code = ref('')
const step = ref<'credentials' | 'verify'>('credentials')
const busy = ref(false)
const message = ref('')

const isSignUp = computed(() => props.mode === 'signUp')
const loaded = computed(() => isSignUp.value ? signUpLoaded.value : signInLoaded.value)

const redirectPath = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') ? value : '/dashboard'
})

const errorMessage = (error: unknown) => {
  const candidate = error as { longMessage?: string, message?: string } | null
  return candidate?.longMessage || candidate?.message || 'Ada yang belum pas. Coba lagi sebentar.'
}

const activateSession = async (sessionId: string | null) => {
  if (!sessionId) {
    message.value = 'Akun berhasil dibuat, tetapi sesi belum siap. Silakan masuk.'
    return
  }

  const client = clerk.value as unknown as {
    setActive?: (params: { session: string, redirectUrl?: string }) => Promise<void>
  } | null

  if (client?.setActive) {
    await client.setActive({ session: sessionId, redirectUrl: redirectPath.value })
  }
  await navigateTo(redirectPath.value)
}

const submitCredentials = async () => {
  message.value = ''
  busy.value = true
  try {
    if (isSignUp.value) {
      const current = signUp.value
      if (!current) return

      const result = await current.create({
        emailAddress: email.value,
        username: username.value || undefined,
        firstName: firstName.value || undefined,
        lastName: lastName.value || undefined,
        password: password.value
      })

      if (result.status === 'complete') {
        await activateSession(result.createdSessionId)
        return
      }

      if (result.unverifiedFields.includes('email_address') || result.status === 'missing_requirements') {
        await current.prepareEmailAddressVerification({ strategy: 'email_code' })
        step.value = 'verify'
        message.value = 'Kode verifikasi sudah dikirim ke email Anda.'
        return
      }

      message.value = 'Akun perlu dilengkapi. Silakan coba lagi atau gunakan tombol bantuan.'
      return
    }

    const current = signIn.value
    if (!current) return

    const result = await current.create({
      identifier: username.value || email.value,
      password: password.value
    })

    if (result.status === 'complete') {
      await activateSession(result.createdSessionId)
      return
    }

    if (result.status === 'needs_second_factor' || result.status === 'needs_client_trust') {
      const emailFactor = result.supportedSecondFactors?.find(factor => factor.strategy === 'email_code')
      if (emailFactor) {
        await current.prepareSecondFactor({ strategy: 'email_code' })
        step.value = 'verify'
        message.value = 'Kode verifikasi tambahan sudah dikirim ke email Anda.'
        return
      }
    }

    message.value = 'Akun ini memerlukan langkah verifikasi tambahan. Silakan gunakan tombol bantuan.'
  } catch (error) {
    message.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

const verifyCode = async () => {
  message.value = ''
  busy.value = true
  try {
    if (isSignUp.value) {
      const current = signUp.value
      if (!current) return
      const result = await current.attemptEmailAddressVerification({ code: code.value })
      if (result.status === 'complete') {
        await activateSession(result.createdSessionId)
      } else {
        message.value = 'Verifikasi belum selesai. Periksa kode Anda.'
      }
      return
    }

    const current = signIn.value
    if (!current) return
    const result = await current.attemptSecondFactor({ strategy: 'email_code', code: code.value })
    if (result.status === 'complete') {
      await activateSession(result.createdSessionId)
    } else {
      message.value = 'Verifikasi belum selesai. Periksa kode Anda.'
    }
  } catch (error) {
    message.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

const oauthProviders = [
  { label: 'Lanjut dengan Google', strategy: 'oauth_google', icon: 'i-simple-icons-google' },
  { label: 'Lanjut dengan GitHub', strategy: 'oauth_github', icon: 'i-simple-icons-github' },
  { label: 'Lanjut dengan LinkedIn', strategy: 'oauth_linkedin_oidc', icon: 'i-simple-icons-linkedin' }
] as const

const continueWith = async (strategy: (typeof oauthProviders)[number]['strategy']) => {
  message.value = ''
  busy.value = true
  try {
    const origin = window.location.origin
    const params = {
      strategy,
      redirectUrl: `${origin}/sso-callback`,
      redirectUrlComplete: `${origin}${redirectPath.value}`
    }

    const current = isSignUp.value ? signUp.value : signIn.value
    if (!current) return
    await current.authenticateWithRedirect(params)
  } catch (error) {
    message.value = errorMessage(error)
    busy.value = false
  }
}

const openHostedFlow = async () => {
  message.value = ''
  try {
    const client = clerk.value as unknown as {
      openSignIn?: (options?: Record<string, unknown>) => Promise<unknown> | undefined
      openSignUp?: (options?: Record<string, unknown>) => Promise<unknown> | undefined
    } | null
    const open = isSignUp.value ? client?.openSignUp : client?.openSignIn
    if (!open) {
      message.value = 'UI Clerk belum tersedia. Pastikan NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY valid dan domain diizinkan di Clerk Dashboard.'
      return
    }
    await open({ routing: 'modal' })
  } catch (error) {
    message.value = errorMessage(error)
  }
}
</script>

<template>
  <div>
    <UAlert
      v-if="!loaded"
      color="primary"
      variant="subtle"
      title="Menyiapkan Clerk..."
      description="Tunggu sebentar, form masuknya hampir siap."
      class="mb-5 rounded-2xl"
    />

    <template v-if="step === 'verify'">
      <UFormField
        label="Kode verifikasi"
        hint="Cek email Anda"
        class="mb-4"
      >
        <UInput
          v-model="code"
          size="lg"
          inputmode="numeric"
          placeholder="6 digit kode"
          class="w-full"
        />
      </UFormField>
      <UButton
        color="primary"
        size="lg"
        block
        :loading="busy"
        class="h-14 rounded-2xl text-base font-semibold"
        @click="verifyCode"
      >
        Verifikasi
      </UButton>
      <button
        type="button"
        class="mt-4 w-full text-center text-sm font-semibold text-sky-700 hover:underline"
        @click="step = 'credentials'"
      >
        Kembali
      </button>
    </template>

    <template v-else>
      <div class="space-y-3">
        <UButton
          v-for="provider in oauthProviders"
          :key="provider.strategy"
          color="neutral"
          variant="outline"
          size="lg"
          block
          :disabled="busy || !loaded"
          class="h-14 rounded-2xl text-base font-semibold"
          :icon="provider.icon"
          @click="continueWith(provider.strategy)"
        >
          {{ provider.label }}
        </UButton>
      </div>

      <div class="my-6 flex items-center gap-3">
        <USeparator class="flex-1" />
        <span class="text-sm text-ink-subtle">atau</span>
        <USeparator class="flex-1" />
      </div>

      <form
        class="space-y-4"
        @submit.prevent="submitCredentials"
      >
        <UFormField
          v-if="isSignUp"
          label="Username"
          class="w-full"
        >
          <UInput
            v-model="username"
            size="lg"
            autocomplete="username"
            placeholder="namapengguna"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="isSignUp"
          label="Nama depan"
          class="w-full"
        >
          <UInput
            v-model="firstName"
            size="lg"
            autocomplete="given-name"
            placeholder="Maya"
            class="w-full"
          />
        </UFormField>

        <UFormField
          v-if="isSignUp"
          label="Nama belakang"
          class="w-full"
        >
          <UInput
            v-model="lastName"
            size="lg"
            autocomplete="family-name"
            placeholder="Putri"
            class="w-full"
          />
        </UFormField>

        <UFormField
          :label="isSignUp ? 'Email' : 'Username atau email'"
          class="w-full"
        >
          <UInput
            v-model="email"
            size="lg"
            :type="isSignUp ? 'email' : 'text'"
            :autocomplete="isSignUp ? 'email' : 'username'"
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
            :autocomplete="isSignUp ? 'new-password' : 'current-password'"
            placeholder="Minimal 8 karakter"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="message"
          color="error"
          variant="subtle"
          :description="message"
          class="rounded-2xl"
        />

        <UButton
          type="submit"
          color="primary"
          size="lg"
          block
          :loading="busy"
          :disabled="!loaded"
          class="h-14 rounded-2xl text-base font-semibold"
        >
          {{ isSignUp ? 'Buat akun' : 'Masuk' }}
        </UButton>
      </form>

      <button
        type="button"
        class="mt-5 w-full text-center text-sm text-ink-subtle hover:text-sky-700 hover:underline"
        @click="openHostedFlow"
      >
        Butuh bantuan verifikasi? Buka Clerk
      </button>
    </template>
  </div>
</template>
