import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

export default function Analytics() {
    return (
        <DashboardLayout header="Analytics & Reporting">
            <Head title="Analytics" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Recycling Rate</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">68.4%</p>
                    <p className="text-xs text-gray-400 mt-1">+2.1% from last month</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Avg Collection Time</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">14m 30s</p>
                    <p className="text-xs text-gray-400 mt-1">Per bin service</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Missed Pickups</h3>
                    <p className="text-3xl font-bold text-red-600 mt-2">1.2%</p>
                    <p className="text-xs text-gray-400 mt-1">SLA Target: &lt; 2.0%</p>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-6 mb-8">
                <h2 className="font-semibold text-gray-800 mb-4">Historical Waste Collection Trends</h2>
                <div className="h-72 flex items-center justify-center bg-gray-50 text-gray-400 border border-dashed border-gray-300 rounded">
                    [Bar Chart: Monthly Waste Collected by Type (Dry, Wet, Hazardous)]
                </div>
            </div>
            
            <div className="flex justify-end">
                <button className="bg-gray-900 text-white px-4 py-2 rounded font-medium hover:bg-gray-800 transition">
                    Export PDF Report
                </button>
            </div>
        </DashboardLayout>
    );
}
