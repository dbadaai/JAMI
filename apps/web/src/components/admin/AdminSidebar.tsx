'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  HomeIcon, 
  BuildingOfficeIcon, 
  UserGroupIcon, 
  MapPinIcon, 
  UsersIcon,
  BeakerIcon,
  Cog6ToothIcon,
  PuzzlePieceIcon
} from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Overview', href: '/admin', icon: HomeIcon },
  {
    name: 'Organization',
    icon: BuildingOfficeIcon,
    items: [
      { name: 'Companies', href: '/admin/organization/companies', icon: BuildingOfficeIcon },
      { name: 'Departments', href: '/admin/organization/departments', icon: PuzzlePieceIcon },
      { name: 'Sites', href: '/admin/organization/sites', icon: MapPinIcon },
      { name: 'Teams', href: '/admin/organization/teams', icon: UserGroupIcon },
      { name: 'Employees', href: '/admin/organization/employees', icon: UsersIcon },
    ],
  },
  {
    name: 'Demo Tools',
    icon: BeakerIcon,
    items: [
      { name: 'Seeding', href: '/admin/demo-tools', icon: BeakerIcon },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <div className='flex flex-col h-full bg-white border-r border-gray-200 overflow-y-auto px-4 py-8'>
      <div className='flex items-center flex-shrink-0 mb-8 px-2'>
        <h2 className='text-xl font-bold text-gray-900'>JAMI Admin</h2>
      </div>
      
      <nav className='flex-1 space-y-8'>
        {navigation.map((group) => (
          <div key={group.name}>
            {group.items ? (
              <>
                <h3 className='px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2'>
                  {group.name}
                </h3>
                <div className='space-y-1'>
                  {group.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          isActive
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <item.icon
                          className={`mr-3 flex-shrink-0 h-5 w-5 ${
                            isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'
                          }`}
                          aria-hidden='true'
                        />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : (
              <Link
                href={group.href}
                className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  pathname === group.href
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <group.icon
                  className={`mr-3 flex-shrink-0 h-5 w-5 ${
                    pathname === group.href ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-500'
                  }`}
                  aria-hidden='true'
                />
                {group.name}
              </Link>
            )}
          </div>
        ))}

        {/* Placeholder System Section */}
        <div>
          <h3 className='px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2'>
            System (Future)
          </h3>
          <div className='px-3 py-2 text-sm text-gray-400 cursor-not-allowed italic'>
            Tenant management coming soon
          </div>
        </div>
      </nav>
      
      <div className='mt-auto pt-4 border-t border-gray-100 px-2'>
        <Link 
            href='/dashboard'
            className='flex items-center text-sm font-medium text-gray-500 hover:text-indigo-600'
        >
            <Cog6ToothIcon className='mr-3 h-5 w-5' />
            Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
