import { Link } from '@tanstack/react-router'
import { t } from 'i18next'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'

interface VerifyEmailProps {
  verified: boolean
}

export function VerifyEmail({ verified }: VerifyEmailProps) {
  return (
    <AuthLayout>
      <Card className='max-w-md gap-4'>
        <CardHeader>
          <CardTitle className='text-base tracking-tight'>
            {t('auth.emailVerification')}
          </CardTitle>
        </CardHeader>
        <CardContent className='flex flex-col items-center gap-4 py-4'>
          {verified ? (
            <>
              <CheckCircle2 className='h-12 w-12 text-green-500' />
              <p className='text-center text-sm text-muted-foreground'>
                {t('auth.yourAccountHasBeenSuccessfullyVerified')}
              </p>
              <Button asChild className='mt-2 w-full'>
                <Link to='/sign-in'>{t('auth.signIn')}</Link>
              </Button>
            </>
          ) : (
            <>
              <XCircle className='h-12 w-12 text-destructive' />
              <p className='text-center text-sm text-muted-foreground'>
                {t('auth.verificationFailedTheLinkMayBe')}
              </p>
            </>
          )}
        </CardContent>
        {!verified && (
          <CardFooter>
            <p className='px-8 text-center text-sm text-muted-foreground'>
              <Link
                to='/sign-up'
                className='underline underline-offset-4 hover:text-primary'
              >
                {t('auth.registerAgain')}
              </Link>{' '}
              or{' '}
              <Link
                to='/sign-in'
                className='underline underline-offset-4 hover:text-primary'
              >
                {t('auth.signIn3')}
              </Link>
              .
            </p>
          </CardFooter>
        )}
      </Card>
    </AuthLayout>
  )
}
