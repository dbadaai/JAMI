import Sidebar from './Sidebar';
import NotificationDropdown from '../notifications/NotificationDropdown';
import UserMenu from './UserMenu';

export default async function EnterpriseShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50 uppercase-sans font-sans overflow-hidden">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <Sidebar />
      </div>

      {/* Main Content Area */}
      <div className="lg:pl-72 flex flex-col flex-1 overflow-hidden">
        
        {/* Top Header - Mock Dev Context Bar & Notifications */}
        <header className="bg-white px-4 py-3 sm:px-6 lg:px-8 border-b border-gray-200 flex justify-end items-center shadow-sm z-10 gap-x-6">
           
           <NotificationDropdown />
           
           <div className="h-4 w-px bg-gray-200"></div>

           <UserMenu />
        </header>

        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
