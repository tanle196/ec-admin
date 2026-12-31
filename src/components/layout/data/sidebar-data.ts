import { t } from 'i18next'
import {
  LayoutDashboard,
  Monitor,
  Bell,
  Palette,
  Settings,
  Wrench,
  UserCog,
  Users,
  Shield,
  ShieldCog,
  KeyRound,
  Tag,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  Star,
  Ticket,
  Boxes,
  Receipt,
  Contact,
  Undo2,
  GalleryHorizontal,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'EC Admin',
      logo: ShoppingBag,
      plan: t('common.dashboard'),
    },
  ],
  navGroups: [
    {
      title: t('common.general'),
      items: [
        {
          title: t('common.dashboard'),
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: t('common.catalog'),
          icon: Boxes,
          items: [
            {
              title: t('common.products'),
              url: '/products',
              icon: ShoppingBag,
            },
            {
              title: t('common.categories'),
              url: '/categories',
              icon: Tag,
            },
            {
              title: t('common.discounts'),
              url: '/discounts',
              icon: Ticket,
            },
            {
              title: t('common.banners'),
              url: '/banners',
              icon: GalleryHorizontal,
            },
          ],
        },
        {
          title: t('common.sales'),
          icon: Receipt,
          items: [
            {
              title: t('common.orders'),
              url: '/orders',
              icon: ShoppingCart,
            },
            {
              title: t('common.payments'),
              url: '/payments',
              icon: CreditCard,
            },
            {
              title: t('common.refundRequests'),
              url: '/refund-requests',
              icon: Undo2,
            },
          ],
        },
        {
          title: t('common.customers'),
          icon: Contact,
          items: [
            {
              title: t('common.users'),
              url: '/users',
              icon: Users,
            },
            {
              title: t('common.reviews'),
              url: '/reviews',
              icon: Star,
            },
          ],
        },
        {
          title: t('common.accessControl'),
          icon: ShieldCog,
          items: [
            {
              title: t('common.roles'),
              url: '/roles',
              icon: Shield,
            },
            {
              title: t('common.permissions'),
              url: '/permissions',
              icon: KeyRound,
            },
          ],
        },
      ],
    },
    {
      title: t('common.other'),
      items: [
        {
          title: t('common.settings'),
          icon: Settings,
          items: [
            {
              title: t('common.profile'),
              url: '/settings',
              icon: UserCog,
            },
            {
              title: t('common.account'),
              url: '/settings/account',
              icon: Wrench,
            },
            {
              title: t('common.appearance'),
              url: '/settings/appearance',
              icon: Palette,
            },
            {
              title: t('common.notifications'),
              url: '/settings/notifications',
              icon: Bell,
            },
            {
              title: t('common.display'),
              url: '/settings/display',
              icon: Monitor,
            },
          ],
        },
      ],
    },
  ],
}
