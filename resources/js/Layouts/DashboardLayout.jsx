import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';

export default function DashboardLayout({ children, header }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role || 'citizen';

    const navLinks = {
        citizen: [
            { name: 'Dashboard', href: route('dashboard') },
            { name: 'Request Pickup', href: route('citizen.request-pickup') },
            { name: 'Complaints', href: route('citizen.complaints') },
        ],
        driver: [
            { name: 'Dashboard', href: route('dashboard') },
            { name: 'My Route', href: route('driver.route') },
            { name: 'Incidents', href: route('driver.incidents') },
        ],
        admin: [
            { name: 'Dashboard', href: route('dashboard') },
            { name: 'User Management', href: route('admin.users') },
            { name: 'Bin Management', href: route('admin.bins') },
            { name: 'Pickup Management', href: route('admin.pickups') },
            { name: 'Complaint Queue', href: route('admin.complaints') },
            { name: 'AI Predictions', href: route('admin.predictions') },
            { name: 'Analytics & Reports', href: route('admin.analytics') },
            { name: 'Notifications', href: route('admin.notifications') },
            { name: 'Audit & Security', href: route('admin.audit-logs') },
            { name: 'System Configuration', href: route('admin.configuration') },
            { name: 'Integration Health', href: route('admin.integrations') },
            { name: 'System Monitor', href: route('admin.system') },
            { name: 'Fleet Monitor', href: route('admin.fleet-monitor') },
            { name: 'Load Balancer', href: route('admin.load-balancer') },
        ],
    };

    const links = navLinks[role] || navLinks.citizen;

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:block">
                <div className="h-16 flex items-center px-6 border-b border-gray-100">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center text-white font-bold">
                            E
                        </div>
                        <span className="font-bold text-gray-900 tracking-tight">EcoSmart {role.charAt(0).toUpperCase() + role.slice(1)}</span>
                    </Link>
                </div>
                <nav className="p-4 space-y-1">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="block px-4 py-2 text-sm font-medium text-gray-600 rounded hover:bg-gray-100 hover:text-gray-900 transition"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
                    <div className="font-semibold text-gray-800">{header || 'Dashboard'}</div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">{auth.user.name}</span>
                        <Link href={route('profile.edit')} className="text-sm text-gray-500 hover:text-gray-900">Profile</Link>
                        <Link href={route('logout')} method="post" as="button" className="text-sm text-gray-500 hover:text-gray-900">
                            Log out
                        </Link>
                    </div>
                </header>

                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
