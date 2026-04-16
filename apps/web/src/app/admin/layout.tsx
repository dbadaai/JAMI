import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='flex h-full'>
      <div className='hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0'>
        <AdminSidebar />
      </div>
      <div className='md:pl-64 flex flex-col flex-1 h-full'>
        <main className='flex-1 relative overflow-y-auto focus:outline-none'>
          {children}
        </main>
      </div>
    </div>
  );
}
