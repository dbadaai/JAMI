import Link from 'next/link';
import { 
  HomeIcon,
  ClipboardDocumentCheckIcon, 
  ChatBubbleBottomCenterTextIcon,
  FlagIcon, 
  ChartBarIcon, 
  ShieldExclamationIcon,
  AcademicCapIcon,
  FireIcon,
  PresentationChartLineIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Tasks', href: '/tasks', icon: ClipboardDocumentCheckIcon },
  { name: 'Feedback', href: '/feedback', icon: ChatBubbleBottomCenterTextIcon },
  { name: 'Objectives', href: '/objectives', icon: FlagIcon },
  { name: 'KPIs', href: '/kpis', icon: ChartBarIcon },
  { name: 'Risks', href: '/risks', icon: ShieldExclamationIcon },
  { name: 'Training', href: '/training-programs', icon: AcademicCapIcon },
];

const adminNavigation = [
  { name: 'Organization Admin', href: '/admin', icon: Cog6ToothIcon },
];

export default function Sidebar() {
  return (
    <div className="flex h-full flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center">
        <span className="text-3xl font-extrabold text-blue-600 tracking-tight">JAMI</span>
      </div>
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-7">
          <li>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Core Platform</div>
            <ul role="list" className="-mx-2 space-y-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="group flex gap-x-3 rounded-xl p-2.5 text-sm font-bold leading-6 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    <item.icon
                      className="h-6 w-6 shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors"
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          <li>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Administration</div>
            <ul role="list" className="-mx-2 space-y-1">
              {adminNavigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="group flex gap-x-3 rounded-xl p-2.5 text-sm font-bold leading-6 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-mono"
                  >
                    <item.icon
                      className="h-6 w-6 shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors"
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
