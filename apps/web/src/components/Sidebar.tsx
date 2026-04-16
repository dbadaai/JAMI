import { 
  HomeIcon,
  ClipboardDocumentCheckIcon, 
  ChatBubbleLeftRightIcon,
  FlagIcon, 
  ChartBarIcon, 
  ShieldCheckIcon, 
  AcademicCapIcon,
  BeakerIcon,
  BellIcon,
  Cog6ToothIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, current: false },
  { name: 'Tasks', href: '/tasks', icon: ClipboardDocumentCheckIcon, current: false },
  { name: 'Feedback', href: '/feedback', icon: ChatBubbleLeftRightIcon, current: false },
  { name: 'Objectives', href: '/objectives', icon: FlagIcon, current: false },
  { name: 'KPIs', href: '/kpis', icon: ChartBarIcon, current: false },
  { name: 'Risk', href: '/risks', icon: ShieldCheckIcon, current: false },
  { name: 'Training', href: '/training-programs', icon: AcademicCapIcon, current: false },
  { name: 'Gamification', href: '/gamification/me', icon: BeakerIcon, current: false },
];

const secondaryNavigation = [
  { name: 'Admin Console', href: '/admin', icon: UserGroupIcon },
  { name: 'Notifications', href: '/notifications', icon: BellIcon },
  { name: 'Settings', href: '#', icon: Cog6ToothIcon },
];

export default function Sidebar() {
  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center">
        <span className="text-2xl font-bold text-indigo-600">JAMI</span>
      </div>
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`
                      group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6
                      ${item.current ? 'bg-gray-50 text-indigo-600' : 'text-gray-700 hover:bg-gray-50 hover:text-indigo-600'}
                    `}
                  >
                    <item.icon
                      className={`h-6 w-6 shrink-0 ${item.current ? 'text-indigo-600' : 'text-gray-400 group-hover:text-indigo-600'}`}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
          <li className="mt-auto">
            <ul role="list" className="-mx-2 space-y-1">
              {secondaryNavigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
                  >
                    <item.icon
                      className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-indigo-600"
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        </ul>
      </nav>
    </div>
  );
}
