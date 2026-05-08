import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

export default function System() {
    return (
        <DashboardLayout header="System Monitor">
            <Head title="System Monitoring" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm border-l-4 border-blue-500">
                    <h3 className="text-gray-500 text-sm font-medium">Pending Queue Jobs</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
                    <p className="text-xs text-gray-400 mt-1">Processed: 1,245</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm border-l-4 border-red-500">
                    <h3 className="text-gray-500 text-sm font-medium">Failed Jobs</h3>
                    <p className="text-3xl font-bold text-red-600 mt-2">0</p>
                    <p className="text-xs text-gray-400 mt-1 text-blue-600 cursor-pointer hover:underline">View Stack Traces</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm border-l-4 border-green-500">
                    <h3 className="text-gray-500 text-sm font-medium">Cache Hit Ratio</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">94.2%</p>
                    <p className="text-xs text-gray-400 mt-1">Driver Location Cache</p>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-8 max-w-4xl">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">Event Listener Tracing</h2>
                    <button className="text-xs text-gray-600 border border-gray-300 rounded px-2 py-1 hover:bg-gray-50">Clear Logs</button>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Fired</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Listener Executed</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Taken</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">App\Events\PickupScheduled</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">NotifyDriver</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">45ms</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Just now</td>
                        </tr>
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">App\Events\DriverLocationUpdated</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">UpdateCachedDriverPosition</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">12ms</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">1 min ago</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </DashboardLayout>
    );
}
