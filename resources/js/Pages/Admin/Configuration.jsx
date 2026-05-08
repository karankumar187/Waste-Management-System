import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Configuration({ configs }) {
    const { flash } = usePage().props;
    
    // Convert array of configs to a flat object for the form
    const initialData = (configs || []).reduce((acc, config) => {
        acc[config.key] = config.value;
        return acc;
    }, {});

    // Extract waste plant coords if exists
    let wpCoords = { lat: '', lng: '' };
    if (initialData['waste_plant_location']) {
        try {
            wpCoords = JSON.parse(initialData['waste_plant_location']);
        } catch (e) {}
    }

    const { data, setData, post, processing } = useForm({
        ...initialData,
        waste_plant_lat: wpCoords.lat || '',
        waste_plant_lng: wpCoords.lng || ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.store-configuration'));
    };

    return (
        <DashboardLayout header="System Configuration">
            <Head title="Configuration" />

            {flash && flash.success && (
                <div className="mb-6 bg-green-50 text-green-800 p-4 rounded-md border border-green-200">
                    {flash.success}
                </div>
            )}

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden max-w-4xl">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800">Optimization Parameters & Thresholds</h2>
                </div>
                <div className="p-6">
                    <form className="space-y-6" onSubmit={submit}>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bin Full Threshold (%)</label>
                                <p className="text-xs text-gray-500 mb-2">Triggers auto-scheduling when a bin hits this capacity.</p>
                                <input 
                                    type="number" 
                                    defaultValue={data['bin_full_threshold'] || "80"}
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Route Nodes (Dijkstra)</label>
                                <p className="text-xs text-gray-500 mb-2">Maximum bins a driver can be assigned in a single route.</p>
                                <input 
                                    type="number" 
                                    defaultValue={data['max_route_nodes'] || "25"}
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">AI Prediction Trigger Interval (Hours)</label>
                                <p className="text-xs text-gray-500 mb-2">How often the Groq AI forecast model runs automatically.</p>
                                <input 
                                    type="number" 
                                    defaultValue={data['ai_trigger_interval'] || "12"}
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Delay Limit Alert (Minutes)</label>
                                <p className="text-xs text-gray-500 mb-2">Threshold before a delay alert is sent to citizens.</p>
                                <input 
                                    type="number" 
                                    defaultValue={data['delay_alert_limit'] || "45"}
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                />
                            </div>
                        </div>

                        <div className="pt-6 mt-6 border-t border-gray-200">
                            <h3 className="font-medium text-gray-800 mb-4">Central Waste Management Plant Location</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Plant Latitude</label>
                                    <input 
                                        type="text" 
                                        value={data.waste_plant_lat}
                                        onChange={e => setData('waste_plant_lat', e.target.value)}
                                        placeholder="e.g. 31.3260"
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Plant Longitude</label>
                                    <input 
                                        type="text" 
                                        value={data.waste_plant_lng}
                                        onChange={e => setData('waste_plant_lng', e.target.value)}
                                        placeholder="e.g. 75.5762"
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200 flex justify-end">
                            <button 
                                type="submit" 
                                disabled={processing}
                                className="bg-gray-900 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition disabled:opacity-50"
                            >
                                {processing ? 'Saving...' : 'Save Configuration'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
