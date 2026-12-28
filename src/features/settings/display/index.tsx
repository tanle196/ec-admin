import { t } from 'i18next'
import { ContentSection } from '../components/content-section'
import { DisplayForm } from './display-form'

export function SettingsDisplay() {
  return (
    <ContentSection
      title={t('settings.display')}
      desc={t('settings.turnItemsOnOrOffTo')}
    >
      <DisplayForm />
    </ContentSection>
  )
}
