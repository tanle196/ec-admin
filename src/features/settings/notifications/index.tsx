import { t } from 'i18next'
import { ContentSection } from '../components/content-section'
import { NotificationsForm } from './notifications-form'

export function SettingsNotifications() {
  return (
    <ContentSection
      title={t('settings.notifications')}
      desc={t('settings.configureHowYouReceiveNotifications')}
    >
      <NotificationsForm />
    </ContentSection>
  )
}
