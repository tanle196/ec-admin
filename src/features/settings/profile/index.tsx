import { t } from 'i18next'
import { ContentSection } from '../components/content-section'
import { ProfileForm } from './profile-form'

export function SettingsProfile() {
  return (
    <ContentSection
      title={t('settings.profile')}
      desc={t('settings.thisIsHowOthersWillSee')}
    >
      <ProfileForm />
    </ContentSection>
  )
}
