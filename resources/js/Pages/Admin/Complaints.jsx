import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Complaints({ complaints }) {
    const [now, setNow] = useState(new Date());
    const [resolvingTicket, setResolvingTicket] = useState(null);
    const [adminNote, setAdminNote] = useState('');

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 60000); // update every minute
        return () => clearInterval(interval);
    }, []);

    const calculateSLA = (status, createdAt) => {
        if (status === 'resolved') return { text: '-', color: 'text-gray-500' };
        
        const created = new Date(createdAt);
        const hoursPassed = (now - created) / (1000 * 60 * 60);
        const hoursRemaining = 24 - hoursPassed;
        
        if (hoursRemaining < 0) {
            return { text: `SLA Breached by ${Math.abs(Math.round(hoursRemaining))} hrs`, color: 'text-red-600 font-bold' };
        }
        
        return { text: `${Math.round(hoursRemaining)} hrs remaining`, color: hoursRemaining < 4 ? 'text-red-500 font-medium' : 'text-yellow-600 font-medium' };
    };

    const handleResolve = (e) => {
        e.preventDefault();
        router.post(route('admin.resolve-complaint', resolvingTicket.id), {
            admin_note: adminNote
        }, {
            onSuccess: () => {
                setResolvingTicket(null);
                setAdminNote('');
            }
        });
    };

    return (
        <DashboardLayout header="Complaint Queue & SLAs">
            <Head title="Complaint Management" />

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">Support Tickets</h2>
                    <div className="flex gap-2">
                        <select className="text-sm border-gray-300 rounded-md shadow-sm">
                            <option>All Statuses</option>
                            <option>Open</option>
                            <option>In Progress</option>
                            <option>Resolved</option>
                        </select>
                    </div>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Citizen</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SLA Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {complaints && complaints.length > 0 ? complaints.map((ticket) => (
                            <tr key={ticket.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                    {ticket.citizen?.name || 'Unknown User'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {ticket.title}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                        ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                                        ticket.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                        {ticket.status}
                                    </span>
                                </td>
                                <td className={`px-6 py-4 whitespace-nowrap text-sm ${calculateSLA(ticket.status, ticket.created_at).color}`}>
                                    {calculateSLA(ticket.status, ticket.created_at).text}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:underline">
                                    {ticket.status !== 'resolved' ? (
                                        <button onClick={() => setResolvingTicket(ticket)} className="text-blue-600 hover:text-blue-900">
                                            Resolve
                                        </button>
                                    ) : (
                                        <span className="text-gray-400 cursor-not-allowed">Resolved</span>
                                    )}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500 text-sm">
                                    No complaints in the queue.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {resolvingTicket && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Resolve Support Ticket
                        </h3>
                        <div className="mb-6 p-4 bg-gray-50 border border-gray-100 rounded-lg">
                            <div className="grid grid-cols-2 gap-4 mb-3">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Citizen</p>
                                    <p className="text-sm text-gray-900">{resolvingTicket.citizen?.name} ({resolvingTicket.citizen?.email})</p>
                                </div>
                                {resolvingTicket.pickup_id && (
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Related Pickup</p>
                                        <p className="text-sm text-blue-600 font-medium">#{resolvingTicket.pickup_id}</p>
                                    </div>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Subject</p>
                                <p className="text-sm text-gray-900 font-medium mb-3">{resolvingTicket.title}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Description</p>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{resolvingTicket.description}</p>
                            </div>
                        </div>

                        <form onSubmit={handleResolve} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Resolution Message (Optional)</label>
                                <textarea 
                                    className="w-full border-gray-300 rounded-md shadow-sm text-sm"
                                    rows="3"
                                    placeholder="Add a note for the citizen..."
                                    value={adminNote}
                                    onChange={e => setAdminNote(e.target.value)}
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => { setResolvingTicket(null); setAdminNote(''); }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md"
                                >
                                    Mark as Resolved
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
