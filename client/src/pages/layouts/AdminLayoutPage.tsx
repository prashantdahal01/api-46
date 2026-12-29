import React from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const AdminLayoutPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const contentPadding = collapsed ? 'md:pl-20' : 'md:pl-[240px]';

  return (
    <div className="min-h-screen bg-[var(--bg-base)] font-sans text-[var(--text-primary)] transition-colors">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />
      <div className={`flex min-h-screen flex-col ${contentPadding} transition-[padding] duration-300`}>
        <Navbar onToggleSidebar={() => setMobileOpen((prev) => !prev)} />
        <main className="flex-1 bg-[var(--bg-base)] px-4 py-6 sm:px-6 lg:px-8">
          <div className="page-enter">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayoutPage;

