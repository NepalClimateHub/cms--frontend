import { IconArticle, IconHome, IconSettings } from '@tabler/icons-react'
import {
  Activity,
  Award,
  BookUser,
  BrainCircuit,
  Briefcase,
  Calendar,
  ClipboardCheck,
  Database,
  FileText,
  Home,
  Library,
  Mail,
  MessageCircle,
  MessageSquareQuote,
  Newspaper,
  PartyPopper,
  Tag,
  Trophy,
  User,
  UserCheck,
  Users,
} from 'lucide-react'
import type { NavGroup } from '../types'

export enum Roles {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  CONTENT_ADMIN = 'CONTENT_ADMIN',
  ORGANIZATION = 'ORGANIZATION',
  INDIVIDUAL = 'INDIVIDUAL',
}

export const sidebarMenus: NavGroup[] = [
  {
    items: [
      {
        title: 'Home',
        url: '/',
        icon: IconHome,
        roles: [
          Roles.SUPER_ADMIN,
          Roles.ADMIN,
          Roles.CONTENT_ADMIN,
          Roles.ORGANIZATION,
        ],
      },
      {
        title: 'Ask AI',
        url: '/ask-ai',
        icon: MessageCircle,
        roles: [
          Roles.SUPER_ADMIN,
          Roles.ADMIN,
          Roles.CONTENT_ADMIN,
          Roles.INDIVIDUAL,
          Roles.ORGANIZATION,
        ],
      },
      {
        title: 'AI Documents',
        url: '/ai-documents',
        icon: BrainCircuit,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN],
      },
      {
        title: 'Events',
        url: '/events/list',
        icon: Calendar,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'News',
        url: '/news/list',
        icon: IconArticle,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Opportunities',
        url: '/opportunities/list',
        icon: PartyPopper,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Vacancies',
        url: '/vacancies',
        icon: UserCheck,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Work/Projects',
        url: '/projects',
        icon: Briefcase,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Resources',
        url: '/resources',
        icon: Library,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Blogs',
        url: '/blog/list',
        icon: Newspaper,
        roles: [
          Roles.SUPER_ADMIN,
          Roles.ADMIN,
          Roles.CONTENT_ADMIN,
          Roles.INDIVIDUAL,
          Roles.ORGANIZATION,
        ],
      },
      {
        title: 'Users',
        url: '/users',
        icon: User,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN],
      },
      {
        title: 'Subscribed Emails',
        url: '/subscribed-emails',
        icon: Mail,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Minutes',
        url: '/minutes',
        icon: FileText,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },
      {
        title: 'Certificates',
        url: '/certificates',
        icon: Award,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
      },

      {
        title: 'Setup',
        icon: IconSettings,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
        items: [
          {
            title: 'Tags & Categories',
            url: '/setup',
            icon: Tag,
            roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
          },
          {
            title: 'Members',
            url: '/members',
            icon: Users,
            roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
          },
          {
            title: 'Climate Practitioners',
            url: '/climate-champions',
            icon: Trophy,
            roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
          },
          {
            title: 'Portfolio Reviews',
            url: '/climate-portfolio/reviews',
            icon: ClipboardCheck,
            roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
          },
          {
            title: 'Testimonials',
            url: '/testimonials',
            icon: MessageSquareQuote,
            roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.CONTENT_ADMIN],
          },
        ],
      },
      {
        title: 'Database Export',
        url: '/database/export',
        icon: Database,
        roles: [Roles.SUPER_ADMIN, Roles.ADMIN],
      },
      {
        title: 'Activities',
        url: '/activities',
        icon: Activity,
        roles: [Roles.SUPER_ADMIN],
      },
    ],
  },
]

/** Minimal nav for `INDIVIDUAL` (and non-org fallback); filtered by `roles` in `useSideBarData`. */
export const generalSidebarData: NavGroup[] = [
  {
    items: [
      {
        title: 'Dashboard',
        url: '/',
        icon: Home,
        roles: [Roles.INDIVIDUAL],
      },
      {
        title: 'Blogs',
        url: '/blog/list',
        icon: Newspaper,
        roles: [Roles.INDIVIDUAL],
      },
      {
        title: 'Climate Portfolio',
        url: '/climate-portfolio',
        icon: BookUser,
        roles: [Roles.INDIVIDUAL],
      },
      {
        title: 'Ask AI',
        url: '/ask-ai',
        icon: MessageCircle,
        roles: [Roles.INDIVIDUAL],
      },
    ],
  },
]
