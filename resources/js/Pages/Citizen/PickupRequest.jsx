import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm } from '@inertiajs/react';

export default function PickupRequest({ bins }) {
    const { data, setData, post, processing, errors } = useForm({
        bin_id: '',
        weight_kg: '',
        waste_type: 'dry',
        scheduled_at: '',
        notes: ''
    });

    const selectedBin = bins?.find(b => b.id.toString() === data.bin_id.toString());
    const remainingLimit = selectedBin ? Math.max(0, selectedBin.capacity - selectedBin.fill_level) : null;
    const isOverweight = selectedBin && data.weight_kg && parseFloat(data.weight_kg) > remainingLimit;
    const binFull = selectedBin && remainingLimit <= 0;

    const submit = (e) => {
        e.preventDefault();
        post(route('citizen.store-pickup'));
    };

    return (
        <DashboardLayout header="Request a Pickup">
            <Head title="Request Pickup" />
            
            <div className="max-w-2xl bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800">Schedule Waste Collection</h2>
                </div>
                <div className="p-6">
                    <form className="space-y-6" onSubmit={submit}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Nearest Bin</label>
                            <select 
                                value={data.bin_id} 
                                onChange={e => setData('bin_id', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                                required
                            >
                                <option value="">-- Choose a Bin Location --</option>
                                {bins && bins.map(bin => (
                                    <option key={bin.id} value={bin.id}>{bin.location_name}</option>
                                ))}
                            </select>
                            {errors.bin_id && <div className="text-red-500 text-sm mt-1">{errors.bin_id}</div>}
                            
                            {selectedBin && (
                                <div className={`mt-2 p-3 rounded-lg text-sm font-medium flex items-start gap-2 ${
                                    binFull ? 'bg-red-50 text-red-700 border border-red-200' :
                                    remainingLimit < selectedBin.capacity * 0.2 ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                                    'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}>
                                    <span>{binFull ? '🚫' : remainingLimit < selectedBin.capacity * 0.2 ? '⚠️' : '✅'}</span>
                                    <div>
                                        <span className="font-bold">{remainingLimit}kg available</span>
                                        <span className="text-xs ml-2 opacity-75">({selectedBin.fill_level}kg used / {selectedBin.capacity}kg capacity)</span>
                                        {binFull && <p className="mt-1 text-xs">This bin is full. Please choose another bin.</p>}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount of Garbage (kg)</label>
                            <input 
                                type="number" 
                                step="0.1"
                                min="0.1"
                                value={data.weight_kg} 
                                onChange={e => setData('weight_kg', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                placeholder="e.g. 5.5"
                                required
                            />
                            {errors.weight_kg && <div className="text-red-500 text-sm mt-1">{errors.weight_kg}</div>}
                            {isOverweight && (
                                <div className="mt-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                                    <p className="font-bold">⚠️ Weight exceeds available space!</p>
                                    <p className="mt-1">You entered <strong>{data.weight_kg}kg</strong> but this bin only has <strong>{remainingLimit}kg</strong> left. Please reduce the weight or choose a different bin.</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Waste Type</label>
                            <select 
                                value={data.waste_type} 
                                onChange={e => setData('waste_type', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                            >
                                <option value="dry">Dry Waste (Plastics, Paper)</option>
                                <option value="wet">Wet Waste (Organic, Food)</option>
                                <option value="hazardous">Hazardous (E-waste, Batteries)</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Date (Optional)</label>
                            <input 
                                type="date" 
                                value={data.scheduled_at} 
                                onChange={e => setData('scheduled_at', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                            <textarea 
                                rows="3" 
                                value={data.notes} 
                                onChange={e => setData('notes', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                placeholder="Any specific instructions for the driver..."
                            ></textarea>
                        </div>
                        
                        <div>
                            <button 
                                type="submit" 
                                disabled={processing || isOverweight || binFull}
                                className="bg-gray-900 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Submitting...' : isOverweight ? 'Weight Exceeds Capacity' : binFull ? 'Bin Full - Choose Another' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
