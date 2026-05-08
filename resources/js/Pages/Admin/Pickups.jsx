import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Pickups({ pickups }) {
    const [selectedPickup, setSelectedPickup] = useState(null);
    const { data, setData, post, processing, reset } = useForm({
        scheduled_at: '',
        status: 'scheduled',
    });

    // Auto-refresh every 1 second
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['pickups'], preserveScroll: true, preserveState: true });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    const handleSchedule = (e) => {
        e.preventDefault();
        post(route('admin.schedule-pickup', selectedPickup.id), {
            onSuccess: () => {
                setSelectedPickup(null);
                reset();
            }
        });
    };

    return (
        <DashboardLayout header="Pickup & Scheduling Control">
            <Head title="Pickup Management" />

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h2 className="font-semibold text-gray-800">All Pickup Requests</h2>
                    <span className="text-sm text-gray-500">Total: {pickups ? pickups.length : 0}</span>
                </div>
                
                {pickups && pickups.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-white">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Citizen</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bin Location</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waste Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Driver</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pickups.map((pickup) => (
                                    <tr key={pickup.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{pickup.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pickup.citizen?.name || 'Unknown'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pickup.bin?.location_name || `Bin #${pickup.bin_id}`}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                pickup.waste_type === 'hazardous' ? 'bg-red-100 text-red-800' :
                                                pickup.waste_type === 'wet' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                                            }`}>
                                                {pickup.waste_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {pickup.driver ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                                        {pickup.driver.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="text-gray-800 font-medium">{pickup.driver.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 text-xs italic">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {pickup.weight_kg ? `${pickup.weight_kg} kg` : '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                pickup.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                                                pickup.status === 'collected' ? 'bg-teal-100 text-teal-800' :
                                                pickup.status === 'reached'   ? 'bg-indigo-100 text-indigo-800' :
                                                pickup.status === 'scheduled' ? 'bg-purple-100 text-purple-800' : 
                                                pickup.status === 'accepted'  ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                                {pickup.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {pickup.created_at ? new Date(pickup.created_at).toLocaleDateString() : '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => setSelectedPickup(pickup)} className="text-indigo-600 hover:text-indigo-900">Manage</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-8 text-center text-gray-500">
                        No pickup requests found.
                    </div>
                )}
            </div>

            {/* Schedule Modal */}
            {selectedPickup && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Manage Pickup #{selectedPickup.id}
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Location: {selectedPickup.bin?.location_name} <br/>
                            Type: {selectedPickup.waste_type}
                        </p>

                        <form onSubmit={handleSchedule} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select 
                                    className="w-full border-gray-300 rounded-md shadow-sm"
                                    value={data.status}
                                    onChange={e => setData('status', e.target.value)}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="scheduled">Scheduled</option>
                                    <option value="accepted">Accepted</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Date</label>
                                <input 
                                    type="date" 
                                    className="w-full border-gray-300 rounded-md shadow-sm"
                                    value={data.scheduled_at}
                                    onChange={e => setData('scheduled_at', e.target.value)}
                                    required={data.status === 'scheduled'}
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setSelectedPickup(null)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-md disabled:opacity-50"
                                >
                                    {processing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
