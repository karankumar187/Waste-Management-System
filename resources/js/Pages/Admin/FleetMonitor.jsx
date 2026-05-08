import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls } from '@/Components/Map';

export default function FleetMonitor() {
    return (
        <DashboardLayout header="Fleet Monitor">
            <Head title="Fleet Monitor" />
            
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">Active Fleet</h2>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Zone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tasks Done</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">John Doe</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">North Sector</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">On Route</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">12 / 15</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-[500px] flex flex-col relative">
                <Map 
                    viewport={{ center: [75.67, 31.27], zoom: 11 }} 
                    className="w-full h-full"
                >
                    <MapControls position="bottom-right" />
                    
                    {/* Simulated Driver Marker in Jalandhar */}
                    <MapMarker longitude={75.5762} latitude={31.3260}>
                        <MarkerContent>
                            <div className="h-6 w-6 rounded-full border-2 border-white bg-green-500 shadow-lg animate-pulse" />
                        </MarkerContent>
                        <MarkerPopup>
                            <div className="text-sm font-medium">John Doe - On Route</div>
                        </MarkerPopup>
                    </MapMarker>
                </Map>
            </div>
        </DashboardLayout>
    );
}
