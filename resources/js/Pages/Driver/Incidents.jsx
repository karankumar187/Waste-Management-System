import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';

export default function Incidents() {
    return (
        <DashboardLayout header="Report Incident">
            <Head title="Incidents" />
            
            <div className="max-w-2xl bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800">Log an Issue or Exception</h2>
                </div>
                <div className="p-6">
                    <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Incident Type</label>
                            <select className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500">
                                <option>Vehicle Breakdown</option>
                                <option>Blocked Road / No Access</option>
                                <option>Bin Vandalized</option>
                                <option>Heavy Traffic Delay</option>
                                <option>Other</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Impacted Bin / Location (Optional)</label>
                            <input type="text" placeholder="e.g. Bin #402" className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Incident Details</label>
                            <textarea rows="4" className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" placeholder="Please provide details so dispatch can assist..."></textarea>
                        </div>
                        
                        <div>
                            <button type="submit" className="bg-red-600 text-white px-6 py-2 rounded font-medium hover:bg-red-700 transition w-full md:w-auto shadow-sm">
                                Submit Incident Report
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
