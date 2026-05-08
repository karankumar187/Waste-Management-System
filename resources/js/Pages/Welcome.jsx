import { Link, Head } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="EcoSmart - Smart Waste Management" />
            <div className="bg-gray-50 text-gray-900 min-h-screen font-sans selection:bg-emerald-500 selection:text-white">
                
                {/* Navigation */}
                <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
                    <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                        <div className="text-2xl font-bold tracking-tighter flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/20">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                            <span className="text-gray-900">
                                EcoSmart
                            </span>
                        </div>
                        <div>
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="font-medium text-emerald-600 hover:text-emerald-700 transition-colors border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-5 py-2 rounded-full"
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <div className="flex gap-4 items-center">
                                    <Link
                                        href={route('login')}
                                        className="font-medium text-gray-600 hover:text-gray-900 transition-colors"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors px-5 py-2 rounded-full shadow-md shadow-emerald-600/20"
                                    >
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </nav>

                {/* Hero Section */}
                <main className="container mx-auto px-6 py-16 md:py-24">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm font-semibold tracking-wide mb-6">
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                Enterprise Waste Logistics
                            </span>
                            
                            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight text-gray-900">
                                Smarter routes. <br/>
                                <span className="text-emerald-600">Cleaner cities.</span>
                            </h1>
                            
                            <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-lg">
                                Predict waste spikes with AI, optimize fleet routes dynamically, and respond to citizen reports in real-time. The ultimate command center for modern municipal sanitation.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link
                                    href={route('register')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-8 py-3.5 rounded-full transition-all shadow-lg shadow-emerald-600/30 text-center"
                                >
                                    Start Optimizing
                                </Link>
                                <a
                                    href="#features"
                                    className="border border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-medium px-8 py-3.5 rounded-full transition-all text-center"
                                >
                                    View Features
                                </a>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-200 rounded-3xl transform rotate-3 scale-105 opacity-50 blur-xl"></div>
                            <img src="/images/hero.png" alt="Smart City Routing" className="relative z-10 w-full rounded-2xl shadow-2xl border border-gray-100" />
                        </div>
                    </div>
                </main>

                {/* Features Section */}
                <section id="features" className="bg-white py-24 border-t border-gray-200">
                    <div className="container mx-auto px-6">
                        <div className="text-center max-w-3xl mx-auto mb-16">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to scale your fleet</h2>
                            <p className="text-gray-500 text-lg">EcoSmart replaces static schedules with intelligent, event-driven architecture.</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
                            <div className="order-2 md:order-1 relative">
                                <img src="/images/feature-ai.png" alt="AI Prediction Dashboard" className="rounded-2xl shadow-xl border border-gray-100 w-full" />
                            </div>
                            <div className="order-1 md:order-2">
                                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                                    <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-gray-900">Groq AI Predictions</h3>
                                <p className="text-gray-600 text-lg leading-relaxed">
                                    Stop sending trucks to empty bins. We leverage ultra-fast LLMs via the Groq API to analyze your historical collection records, predicting overflows before they happen and recommending dynamic schedule adjustments.
                                </p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-5">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                    </svg>
                                </div>
                                <h4 className="text-xl font-bold mb-2 text-gray-900">Dijkstra Routing</h4>
                                <p className="text-gray-600">Calculates the absolute shortest path across the city grid, cutting fuel costs by up to 30%.</p>
                            </div>

                            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-5">
                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                    </svg>
                                </div>
                                <h4 className="text-xl font-bold mb-2 text-gray-900">Event-Driven Alerts</h4>
                                <p className="text-gray-600">If a citizen reports an emergency overflow, drivers get rerouted instantly via our event architecture.</p>
                            </div>

                            <div className="p-8 rounded-2xl bg-gray-50 border border-gray-100 hover:shadow-md transition-shadow">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-5">
                                    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                </div>
                                <h4 className="text-xl font-bold mb-2 text-gray-900">Citizen Transparency</h4>
                                <p className="text-gray-600">Citizens can track resolution SLAs in real-time, building trust between the city and its people.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="bg-emerald-600 text-white py-20 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to clean up your operations?</h2>
                    <Link
                        href={route('register')}
                        className="inline-block bg-white text-emerald-600 font-bold px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all transform hover:-translate-y-1"
                    >
                        Create an Account
                    </Link>
                </section>
                
                {/* Footer */}
                <footer className="bg-gray-900 py-8 text-center text-gray-400 text-sm">
                    &copy; {new Date().getFullYear()} EcoSmart. All rights reserved.
                </footer>
            </div>
        </>
    );
}
