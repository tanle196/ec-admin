import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { t } from 'i18next'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { setCookie } from '@/lib/cookies'
import { getErrorMessage } from '@/lib/utils'
import { REFRESH_TOKEN } from '@/constants/cookies'
import { useProfile } from '@/features/users/hooks/useProfile'
import { userKeys } from '@/features/users/queryKeys'
import { useLogin } from './useLogin'
import { useRegister } from './useRegister'
import { useVerifyAccount } from './useVerifyAccount'

export const useAuthActions = () => {
  const { mutateAsync: login, isPending } = useLogin()
  const { mutateAsync: register, isPending: isRegistering } = useRegister()
  const { mutateAsync: verifyAccount, isPending: isVerifying } =
    useVerifyAccount()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const { refetch: getUserProfile, isFetching: isFetchingProfile } = useProfile(
    { enabled: false }
  )
  const setUser = useAuthStore((s) => s.auth.setUser)

  const isLoading =
    isPending || isFetchingProfile || isRegistering || isVerifying

  const handleRegister = async (data: { email: string; password: string }) => {
    const registerFlow = register({ body: data })

    toast.promise(registerFlow, {
      id: 'register',
      loading: t('auth.creatingAccount'),
      success: t('auth.accountCreatedPleaseVerifyYourEmail'),
      error: (err) => getErrorMessage(err, t('auth.registrationFailed')),
    })

    try {
      await registerFlow
      navigate({
        to: '/sign-in',
      })
    } catch {
      //noop - toast.promise handles error display
    }
  }

  const handleVerifyAccount = async (token: string) => {
    const verifyFlow = verifyAccount({ body: { token } })

    toast.promise(verifyFlow, {
      id: 'verify',
      loading: t('auth.verifyingAccount'),
      success: t('auth.accountVerifiedPleaseSignIn'),
      error: (err) =>
        getErrorMessage(err, t('auth.verificationFailedInvalidOrExpiredCode')),
    })

    try {
      await verifyFlow
      navigate({ to: '/sign-in', replace: true })
    } catch {
      //noop - toast.promise handles error display
    }
  }

  const handleLogin = async (
    data: { email: string; password: string },
    redirectTo?: string
  ) => {
    const loginFlow = (async () => {
      const { accessToken, refreshToken } = await login({ body: data })

      if (accessToken) {
        auth.setAccessToken(accessToken)
      }
      if (refreshToken) {
        setCookie(REFRESH_TOKEN, refreshToken)
      }

      try {
        const { data: profile } = await getUserProfile()
        if (!profile) {
          throw new Error('Failed to load user profile')
        }
        setUser({
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          id: (profile as any).id as string | undefined,
          name: profile.name,
          email: profile.email,
          role: profile.roles,
        })
      } catch {
        auth.reset()
        throw new Error('Failed to load user profile')
      }
    })()

    toast.promise(loginFlow, {
      id: 'login',
      loading: t('auth.signingIn'),
      success: t('auth.welcomeBack'),
      error: (err) => getErrorMessage(err, t('auth.loginFailed')),
    })

    try {
      await loginFlow
      navigate({ to: redirectTo || '/', replace: true })
    } catch {
      //noop - toast.promise handles error display
    }
  }

  const handleLogout = () => {
    auth.reset()
    queryClient.removeQueries({ queryKey: userKeys.profile() })
    navigate({ to: '/sign-in' })
  }

  return {
    handleLogin,
    handleRegister,
    handleVerifyAccount,
    handleLogout,
    isLoading,
  }
}
