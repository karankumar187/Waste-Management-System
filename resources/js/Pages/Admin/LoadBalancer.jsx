import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function LoadBalancer() {
    const [algorithm, setAlgorithm] = useState('Round Robin');
    
    return (
        <DashboardLayout header="Load Balancer Simulator">
            <Head title="Load Balancer Simulator" />

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Virtual Server Traffic</h2>
                    <p className="text-sm text-gray-500">Monitor simulated API traffic across your microservices nodes.</p>
                </div>
                <div className="flex gap-2 bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
                    <button 
                        onClick={() => setAlgorithm('Round Robin')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${algorithm === 'Round Robin' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Round Robin
                    </button>
                    <button 
                        onClick={() => setAlgorithm('Least Connections')}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${algorithm === 'Least Connections' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        Least Connections
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Server 1 */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    </div>
                    <h3 className="font-bold text-gray-900">Node-1 (US-East)</h3>
                    <p className="text-sm text-gray-500 mb-4">Active Status: Healthy</p>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-bold text-gray-900">142</span>
                        <span className="text-sm text-gray-500">active connections</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-gray-900 h-1.5 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded font-medium hover:bg-red-100 border border-red-100">Simulate Failure</button>
                    </div>
                </div>

                {/* Server 2 */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                        <span className="flex h-3 w-3 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    </div>
                    <h3 className="font-bold text-gray-900">Node-2 (US-East)</h3>
                    <p className="text-sm text-gray-500 mb-4">Active Status: Healthy</p>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-3xl font-bold text-gray-900">140</span>
                        <span className="text-sm text-gray-500">active connections</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-gray-900 h-1.5 rounded-full" style={{ width: '43%' }}></div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded font-medium hover:bg-red-100 border border-red-100">Simulate Failure</button>
                    </div>
                </div>

                {/* Server 3 */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4">
                        <span className="flex h-3 w-3 relative">
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                    </div>
                    <h3 className="font-bold text-gray-900">Node-3 (EU-West)</h3>
                    <p className="text-sm text-red-500 mb-4 font-medium">Active Status: Failed (Simulated)</p>
                    <div className="flex items-baseline gap-2 mb-2 opacity-50">
                        <span className="text-3xl font-bold text-gray-900">0</span>
                        <span className="text-sm text-gray-500">active connections</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-gray-900 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded font-medium hover:bg-green-100 border border-green-100">Restore Node</button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex flex-col items-center justify-center">
                <button className="bg-gray-900 text-white px-6 py-3 rounded font-medium hover:bg-gray-800 transition shadow-lg">
                    🚀 Simulate 1,000 Traffic Spike Requests
                </button>
                <p className="text-sm text-gray-500 mt-3 text-center max-w-lg">
                    This will dispatch a simulated traffic load to the Laravel backend. The `LoadBalancerMiddleware` will track active connections in Redis and actively reroute requests to healthy nodes based on the selected "{algorithm}" strategy.
                </p>
            </div>
        </DashboardLayout>
    );
}
