import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MapControls, useMap, satelliteStyle } from '@/Components/Map';
import { useEffect, useState } from 'react';

function MapClickHandler({ onMapClick }) {
    const { map } = useMap();
    useEffect(() => {
        if (!map) return;
        const handler = (e) => {
            onMapClick(e.lngLat);
        };
        map.on('click', handler);
        return () => {
            map.off('click', handler);
        };
    }, [map, onMapClick]);
    return null;
}

export default function Bins({ bins }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        location_name: '',
        latitude: '',
        longitude: '',
        fill_level: 0,
        zone: 'North Sector'
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/bins', {
            onSuccess: () => reset(),
        });
    };

    const [editingBin, setEditingBin] = useState(null);
    const { data: editData, setData: setEditData, put: putEdit, processing: editing, reset: resetEdit } = useForm({
        location_name: '',
        capacity: '',
        status: 'active'
    });

    const openEdit = (bin) => {
        setEditingBin(bin);
        setEditData({
            location_name: bin.location_name,
            capacity: bin.capacity,
            status: bin.status
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        putEdit(`/admin/bins/${editingBin.id}`, {
            onSuccess: () => {
                setEditingBin(null);
                resetEdit();
            }
        });
    };

    return (
        <DashboardLayout header="Area & Bin Management">
            <Head title="Bin Management" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Create Bin Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="font-semibold text-gray-800">Add Smart Bin</h2>
                        </div>
                        <div className="p-6">
                            <div className="mb-6 h-64 rounded-lg overflow-hidden border border-gray-300 relative">
                                <Map 
                                    viewport={{ center: [75.696, 31.254], zoom: 14 }} 
                                    styles={{ light: satelliteStyle, dark: satelliteStyle }}
                                    className="w-full h-full cursor-crosshair"
                                >
                                    <MapControls position="bottom-right" />
                                    <MapClickHandler onMapClick={(lngLat) => {
                                        setData(data => ({
                                            ...data,
                                            latitude: lngLat.lat.toFixed(6),
                                            longitude: lngLat.lng.toFixed(6)
                                        }));
                                    }} />
                                    {data.latitude && data.longitude && !isNaN(data.latitude) && !isNaN(data.longitude) && (
                                        <MapMarker longitude={parseFloat(data.longitude)} latitude={parseFloat(data.latitude)}>
                                            <MarkerContent>
                                                <div className="h-6 w-6 rounded-full border-2 border-white bg-blue-500 shadow-lg" />
                                            </MarkerContent>
                                        </MapMarker>
                                    )}
                                </Map>
                                <div className="absolute top-2 left-2 bg-white/90 backdrop-blur text-xs px-2 py-1 rounded shadow text-gray-700 pointer-events-none z-10">
                                    Click map to set coordinates
                                </div>
                            </div>
                            <form className="space-y-4" onSubmit={submit}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
                                    <input 
                                        type="text" 
                                        value={data.location_name} 
                                        onChange={e => setData('location_name', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                                        <input 
                                            type="text" 
                                            value={data.latitude} 
                                            onChange={e => setData('latitude', e.target.value)}
                                            className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                                        <input 
                                            type="text" 
                                            value={data.longitude} 
                                            onChange={e => setData('longitude', e.target.value)}
                                            className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Zone</label>
                                    <select 
                                        value={data.zone} 
                                        onChange={e => setData('zone', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                                    >
                                        <option value="North Sector">North Sector</option>
                                        <option value="South Sector">South Sector</option>
                                        <option value="East Locality">East Locality</option>
                                        <option value="West Downtown">West Downtown</option>
                                    </select>
                                </div>

                                <div className="pt-2">
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="bg-gray-900 text-white px-4 py-2 rounded w-full font-medium hover:bg-gray-800 transition disabled:opacity-50"
                                    >
                                        {processing ? 'Adding...' : 'Add Bin'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Bins List */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h2 className="font-semibold text-gray-800">Active Bins Network</h2>
                            <span className="text-sm text-gray-500">Total: {bins ? bins.length : 0}</span>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coordinates</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {bins && bins.map((bin) => {
                                    const fillPercent = Math.min(100, Math.round((bin.fill_level / bin.capacity) * 100));
                                    return (
                                    <tr key={bin.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {bin.location_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {bin.latitude}, {bin.longitude}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                              <div className={`h-2.5 rounded-full ${fillPercent > 80 ? 'bg-red-600' : (fillPercent > 50 ? 'bg-yellow-400' : 'bg-green-600')}`} style={{width: `${fillPercent}%`}}></div>
                                            </div>
                                            <span className="text-xs text-gray-500 mt-1">{bin.fill_level}kg / {bin.capacity}kg ({fillPercent}%)</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => openEdit(bin)}
                                                className="text-indigo-600 hover:text-indigo-900"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {editingBin && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Edit Bin Setup
                        </h3>
                        <form onSubmit={submitEdit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
                                <input 
                                    type="text" 
                                    className="w-full border-gray-300 rounded-md shadow-sm"
                                    value={editData.location_name}
                                    onChange={e => setEditData('location_name', e.target.value)}
                                    required
                                />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Capacity Limit (kg)</label>
                                <input 
                                    type="number" 
                                    className="w-full border-gray-300 rounded-md shadow-sm"
                                    value={editData.capacity}
                                    onChange={e => setEditData('capacity', e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select 
                                    className="w-full border-gray-300 rounded-md shadow-sm"
                                    value={editData.status}
                                    onChange={e => setEditData('status', e.target.value)}
                                >
                                    <option value="active">Active</option>
                                    <option value="maintenance">Maintenance</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setEditingBin(null)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editing}
                                    className="px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-md disabled:opacity-50"
                                >
                                    {editing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
