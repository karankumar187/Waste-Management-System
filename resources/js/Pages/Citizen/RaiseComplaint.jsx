import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function RaiseComplaint({ pickups }) {
    const { data, setData, post, processing, errors } = useForm({
        pickup_id: '',
        subject: '',
        description: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('citizen.store-complaint'));
    };

    return (
        <DashboardLayout header="Raise a Complaint">
            <Head title="Raise Complaint" />
            
            <div className="mb-4">
                <Link href={route('citizen.complaints')} className="text-gray-500 hover:text-gray-900 text-sm flex items-center gap-1">
                    &larr; Back to Complaints
                </Link>
            </div>

            <div className="max-w-2xl bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800">Submit Support Ticket</h2>
                </div>
                <div className="p-6">
                    <form className="space-y-6" onSubmit={submit}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <input 
                                type="text" 
                                value={data.subject} 
                                onChange={e => setData('subject', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                placeholder="e.g., Missed pickup, Overflowing bin..."
                                required
                            />
                            {errors.subject && <div className="text-red-500 text-sm mt-1">{errors.subject}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Related Pickup (Optional)</label>
                            <select 
                                value={data.pickup_id} 
                                onChange={e => setData('pickup_id', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                            >
                                <option value="">-- General Complaint --</option>
                                {pickups && pickups.map(pickup => (
                                    <option key={pickup.id} value={pickup.id}>
                                        Pickup #{pickup.id} ({pickup.bin ? pickup.bin.location_name : 'No Bin'}) - {new Date(pickup.created_at).toLocaleDateString()}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea 
                                rows="5" 
                                value={data.description} 
                                onChange={e => setData('description', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                placeholder="Please provide details about the issue..."
                                required
                            ></textarea>
                            {errors.description && <div className="text-red-500 text-sm mt-1">{errors.description}</div>}
                        </div>
                        
                        <div>
                            <button 
                                type="submit" 
                                disabled={processing}
                                className="bg-gray-900 text-white px-6 py-2 rounded font-medium hover:bg-gray-800 transition disabled:opacity-50"
                            >
                                {processing ? 'Submitting...' : 'Submit Complaint'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
}
