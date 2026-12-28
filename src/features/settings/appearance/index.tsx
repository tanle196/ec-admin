import { t } from 'i18next'
import { ContentSection } from '../components/content-section'
import { AppearanceForm } from './appearance-form'

export function SettingsAppearance() {
  return (
    <ContentSection
      title={t('settings.appearance')}
      desc={t('settings.customizeTheAppearanceOfTheApp')}
    >
      <AppearanceForm />
    </ContentSection>
  )
}
