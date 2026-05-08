import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen flex selection:bg-emerald-500 selection:text-white">
            {/* Left Side - Image/Brand */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-emerald-900">
                <img 
                    src="/images/auth-bg.png" 
                    alt="EcoSmart Pattern" 
                    className="absolute inset-0 w-full h-full object-cover opacity-90 mix-blend-overlay"
                />
                <div className="relative z-10 flex flex-col justify-between p-12 w-full h-full bg-gradient-to-t from-emerald-900/80 to-transparent">
                    <div>
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                            <span className="text-2xl font-bold text-white tracking-tight">EcoSmart</span>
                        </Link>
                    </div>
                    <div>
                        <h2 className="text-4xl font-bold text-white mb-4">Intelligent infrastructure for modern cities.</h2>
                        <p className="text-emerald-100 text-lg">Join the network of municipalities revolutionizing their waste logistics.</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-24 bg-white">
                <div className="mx-auto w-full max-w-sm">
                    {/* Mobile Logo */}
                    <div className="lg:hidden mb-8 text-center">
                        <Link href="/" className="inline-flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                            <span className="text-2xl font-bold text-gray-900 tracking-tight">EcoSmart</span>
                        </Link>
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
}
