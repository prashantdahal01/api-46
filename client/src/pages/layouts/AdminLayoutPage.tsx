import React from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Navbar from '../../components/admin/Navbar';

const AdminLayoutPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [collapsed, setCollapsed] = React.useState(false);
	const [mobileOpen, setMobileOpen] = React.useState(false);

	const contentPadding = collapsed ? 'md:pl-20' : 'md:pl-64';

	return (
		<div className="min-h-screen bg-slate-50 font-sans text-slate-900 transition dark:bg-slate-950 dark:text-slate-100">
			<Sidebar
				collapsed={collapsed}
				mobileOpen={mobileOpen}
				onCloseMobile={() => setMobileOpen(false)}
				onToggleCollapse={() => setCollapsed((prev) => !prev)}
			/>
			<div className={`flex min-h-screen flex-col ${contentPadding} transition-[padding] duration-300`}>
				<Navbar
					onToggleSidebar={() => setMobileOpen((prev) => !prev)}
				/>
				<main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
			</div>
		</div>
	);
};

export default AdminLayoutPage;

