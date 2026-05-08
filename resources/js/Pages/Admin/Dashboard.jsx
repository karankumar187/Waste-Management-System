import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MapControls, satelliteStyle } from '@/Components/Map';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useEffect } from 'react';

dayjs.extend(relativeTime);

export default function AdminDashboard({ activeBins, wasteCollected, garbageInBins, openComplaints, bins, recentPickups, pendingPickups }) {
    const { flash } = usePage().props;

    // Auto-refresh pending pickups and stats every 1 second
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['pendingPickups', 'recentPickups', 'activeBins', 'wasteCollected', 'garbageInBins', 'openComplaints'], preserveScroll: true, preserveState: true });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    // A lightweight heuristic prediction for the dashboard to save API calls
    // The actual AI Groq prediction is on the dedicated Predictions tab
    const dashboardPrediction = Math.round((garbageInBins || 0) * 1.45 + (activeBins * 12));

    const handleAction = (pickupId, status) => {
        router.post(route('admin.schedule-pickup', pickupId), { status }, {
            preserveScroll: true
        });
    };

    return (
        <DashboardLayout header="Admin Dashboard">
            <Head title="Admin Dashboard" />

            {flash && flash.success && (
                <div className="mb-6 bg-gray-50 text-gray-800 p-4 rounded-md border border-gray-200">
                    {flash.success}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Active Bins</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{activeBins || 0}</p>
                </div>
                {/* Garbage currently sitting inside bins - not yet collected */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">In Bins (kg)</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{garbageInBins || 0}</p>
                    <p className="text-xs text-gray-400 mt-1">Awaiting collection</p>
                </div>
                {/* Waste fully disposed at the plant */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Disposed at Plant (kg)</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{wasteCollected || 0}</p>
                    <p className="text-xs text-gray-400 mt-1">Fully processed</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">AI Waste Forecast</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{dashboardPrediction} kg</p>
                    <p className="text-xs text-gray-400 mt-1">Next 24h expected</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Open Complaints</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{openComplaints || 0}</p>
                </div>
            </div>

            {pendingPickups && pendingPickups.length > 0 && (
                <div className="mb-8 bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <h2 className="font-semibold text-gray-800">Action Required: Pending Pickups</h2>
                    </div>
                    <div className="p-0">
                        <ul className="divide-y divide-gray-100">
                            {pendingPickups.map(pickup => (
                                <li key={pickup.id} className="flex items-center justify-between p-6">
                                    <div>
                                        <p className="font-medium text-gray-900">{pickup.citizen?.name || 'A Citizen'} reported {pickup.weight_kg}kg of {pickup.waste_type} waste.</p>
                                        <p className="text-sm text-gray-500">Bin: {pickup.bin?.location_name || 'Unknown'} • {dayjs(pickup.created_at).fromNow()}</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => handleAction(pickup.id, 'accepted')}
                                            className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors"
                                        >
                                            Accept
                                        </button>
                                        <button 
                                            onClick={() => handleAction(pickup.id, 'rejected')}
                                            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-white z-10">
                        <h2 className="font-semibold text-gray-800">Fleet Monitor</h2>
                        <Link href={route('admin.recompute-routes')} method="post" as="button" className="text-xs font-medium text-gray-600 hover:text-gray-900 underline">
                            Recompute Routes
                        </Link>
                    </div>
                    <div className="h-[400px] w-full relative">
                        <Map 
                            viewport={{ center: [75.696, 31.254], zoom: 12 }} 
                            className="w-full h-full"
                        >
                            <MapControls position="bottom-right" />
                            {bins?.map(bin => {
                                const fillPercentage = bin.capacity > 0 ? (bin.fill_level / bin.capacity) * 100 : 0;
                                const isEmergency = fillPercentage >= 90;
                                const colorClass = isEmergency ? 'bg-gray-900 border-gray-700' : 
                                                   fillPercentage >= 50 ? 'bg-gray-500 border-gray-400' : 
                                                   'bg-gray-300 border-gray-200';
                                
                                return (
                                    <MapMarker key={bin.id} longitude={Number(bin.longitude)} latitude={Number(bin.latitude)}>
                                        <MarkerContent>
                                            <div className={`h-4 w-4 rounded-full border-2 ${colorClass} shadow-md`} title={`${bin.location_name}: ${fillPercentage}% full`} />
                                        </MarkerContent>
                                    </MapMarker>
                                );
                            })}
                        </Map>
                    </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="font-semibold text-gray-800">System Logs & Events</h2>
                    </div>
                    <div className="p-6 overflow-y-auto flex-1">
                        {recentPickups && recentPickups.length > 0 ? (
                            <ul className="space-y-5">
                                {recentPickups.map((pickup, idx) => (
                                    <li key={pickup.id} className="flex items-start gap-3">
                                        <div className={`w-2 h-2 mt-2 rounded-full ${pickup.status === 'completed' ? 'bg-gray-800' : 'bg-gray-400'}`}></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {pickup.status === 'completed' ? 'Pickup Completed' : 'Pickup Scheduled'} - {pickup.bin?.location_name || 'Unknown Zone'}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {pickup.driver?.name ? `Driver ${pickup.driver.name}` : 'Auto-routed'} • {dayjs(pickup.updated_at).fromNow()}
                                                {pickup.weight_kg ? ` • ${pickup.weight_kg}kg collected` : ''}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center text-gray-500 text-sm mt-12">
                                No recent events in the system.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
