import { t } from 'i18next'
import { ContentSection } from '../components/content-section'
import { AccountForm } from './account-form'

export function SettingsAccount() {
  return (
    <ContentSection
      title={t('settings.account')}
      desc={t('settings.updateYourAccountSettingsSetYour')}
    >
      <AccountForm />
    </ContentSection>
  )
}
