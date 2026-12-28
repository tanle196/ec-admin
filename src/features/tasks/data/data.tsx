import { t } from 'i18next'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Circle,
  CheckCircle,
  AlertCircle,
  Timer,
  HelpCircle,
  CircleOff,
} from 'lucide-react'

export const labels = [
  {
    value: 'bug',
    label: t('tasks.bug'),
  },
  {
    value: 'feature',
    label: t('tasks.feature'),
  },
  {
    value: 'documentation',
    label: t('tasks.documentation'),
  },
]

export const statuses = [
  {
    label: t('tasks.backlog'),
    value: 'backlog' as const,
    icon: HelpCircle,
  },
  {
    label: t('tasks.todo'),
    value: 'todo' as const,
    icon: Circle,
  },
  {
    label: t('tasks.inProgress'),
    value: 'in progress' as const,
    icon: Timer,
  },
  {
    label: t('tasks.done'),
    value: 'done' as const,
    icon: CheckCircle,
  },
  {
    label: t('tasks.canceled'),
    value: 'canceled' as const,
    icon: CircleOff,
  },
]

export const priorities = [
  {
    label: t('tasks.low'),
    value: 'low' as const,
    icon: ArrowDown,
  },
  {
    label: t('tasks.medium'),
    value: 'medium' as const,
    icon: ArrowRight,
  },
  {
    label: t('tasks.high'),
    value: 'high' as const,
    icon: ArrowUp,
  },
  {
    label: t('tasks.critical'),
    value: 'critical' as const,
    icon: AlertCircle,
  },
]
