import { t } from 'i18next'
import { Shield, UserCheck, Users, CreditCard } from 'lucide-react'

export const roleList = [
  {
    label: t('users.superadmin'),
    value: 'super-admin',
    icon: Shield,
  },
  {
    label: t('users.admin'),
    value: 'admin',
    icon: UserCheck,
  },
  {
    label: t('users.manager'),
    value: 'member',
    icon: Users,
  },
  {
    label: t('users.cashier'),
    value: 'cashier',
    icon: CreditCard,
  },
] as const
