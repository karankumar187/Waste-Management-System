import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, usePage } from '@inertiajs/react';

export default function Notifications({ notifications }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        message: '',
        severity: 'info',
        target_audience: 'all',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.store-notification', {
            onSuccess: () => reset()
        }));
    };

    return (
        <DashboardLayout header="Notification Management">
            <Head title="Notifications" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Broadcast Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="font-semibold text-gray-800">Broadcast Alert</h2>
                        </div>
                        <div className="p-6">
                            <form className="space-y-4" onSubmit={submit}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                    <textarea 
                                        rows="4"
                                        value={data.message} 
                                        onChange={e => setData('message', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500" 
                                        placeholder="Enter the alert message to broadcast..."
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                                    <select 
                                        value={data.severity} 
                                        onChange={e => setData('severity', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                                    >
                                        <option value="info">Info</option>
                                        <option value="warning">Warning</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                                    <select 
                                        value={data.target_audience} 
                                        onChange={e => setData('target_audience', e.target.value)}
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-gray-500 focus:ring-gray-500"
                                    >
                                        <option value="all">All Users</option>
                                        <option value="citizens">Citizens Only</option>
                                        <option value="drivers">Drivers Only</option>
                                        <option value="admins">Admins Only</option>
                                    </select>
                                </div>

                                <div className="pt-2">
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="bg-gray-900 text-white px-4 py-2 rounded w-full font-medium hover:bg-gray-800 transition disabled:opacity-50"
                                    >
                                        {processing ? 'Sending...' : 'Send Broadcast'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Notifications Log */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h2 className="font-semibold text-gray-800">Broadcast History</h2>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Audience</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent At</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {notifications && notifications.length > 0 ? notifications.map((notif) => (
                                    <tr key={notif.id}>
                                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                                            {notif.message}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                notif.severity === 'critical' ? 'bg-red-100 text-red-800' :
                                                notif.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                                'bg-blue-100 text-blue-800'
                                            }`}>
                                                {notif.severity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            {notif.target_audience}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(notif.sent_at).toLocaleString()}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500 text-sm">
                                            No broadcast history found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
