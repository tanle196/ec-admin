import { t } from 'i18next'
import {
  Construction,
  LayoutDashboard,
  Monitor,
  Bug,
  ListTodo,
  FileX,
  HelpCircle,
  Lock,
  Bell,
  Package,
  Palette,
  ServerOff,
  Settings,
  Wrench,
  UserCog,
  UserX,
  Users,
  MessagesSquare,
  ShieldCheck,
  AudioWaveform,
  Command,
  GalleryVerticalEnd,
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
import { ClerkLogo } from '@/assets/clerk-logo'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  teams: [
    {
      name: 'Shadcn Admin',
      logo: Command,
      plan: t('common.viteShadcnui'),
    },
    {
      name: 'Acme Inc',
      logo: GalleryVerticalEnd,
      plan: t('common.enterprise'),
    },
    {
      name: 'Acme Corp.',
      logo: AudioWaveform,
      plan: t('common.startup'),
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
          title: t('common.tasks'),
          url: '/tasks',
          icon: ListTodo,
        },
        {
          title: t('common.apps'),
          url: '/apps',
          icon: Package,
        },
        {
          title: t('common.chats'),
          url: '/chats',
          badge: '3',
          icon: MessagesSquare,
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
      title: t('common.pages'),
      items: [
        {
          title: t('common.auth'),
          icon: ShieldCheck,
          items: [
            {
              title: t('common.signIn'),
              url: '/sign-in',
            },
            {
              title: t('common.signIn2Col'),
              url: '/sign-in-2',
            },
            {
              title: t('common.signUp'),
              url: '/sign-up',
            },
            {
              title: t('common.forgotPassword'),
              url: '/forgot-password',
            },
            {
              title: 'OTP',
              url: '/otp',
            },
          ],
        },
        {
          title: t('common.securedByClerk'),
          icon: ClerkLogo,
          items: [
            {
              title: t('common.signIn'),
              url: '/clerk/sign-in',
            },
            {
              title: t('common.signUp'),
              url: '/clerk/sign-up',
            },
            {
              title: t('common.userManagement'),
              url: '/clerk/user-management',
            },
          ],
        },
        {
          title: t('common.errors'),
          icon: Bug,
          items: [
            {
              title: t('common.unauthorized'),
              url: '/errors/unauthorized',
              icon: Lock,
            },
            {
              title: t('common.forbidden'),
              url: '/errors/forbidden',
              icon: UserX,
            },
            {
              title: t('common.notFound'),
              url: '/errors/not-found',
              icon: FileX,
            },
            {
              title: t('common.internalServerError'),
              url: '/errors/internal-server-error',
              icon: ServerOff,
            },
            {
              title: t('common.maintenanceError'),
              url: '/errors/maintenance-error',
              icon: Construction,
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
        {
          title: t('common.helpCenter'),
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
