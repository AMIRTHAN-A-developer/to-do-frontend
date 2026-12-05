import { FiUser, FiFolder, FiCalendar, FiSun } from 'react-icons/fi'

export const TABS = [
  { key: 'daily', label: 'Daily Task', icon: FiSun },
  { key: 'personal', label: 'Personal Task', icon: FiUser },
  { key: 'projects', label: 'Projects Task', icon: FiFolder },
  { key: 'scheduled', label: 'Scheduled Task', icon: FiCalendar },
] as const

export type TabKey = (typeof TABS)[number]['key']
