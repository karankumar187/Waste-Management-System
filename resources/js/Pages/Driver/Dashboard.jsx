import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { Map as MapIcon, Navigation, IndianRupee, TrendingUp, Zap } from 'lucide-react';

export default function DriverDashboard({
    emergencyPickups, activePickup, completedCount, recentPickups,
    totalEarnings, todayEarnings, todayCompletedCount, earningsHistory
}) {
    const { post, processing } = useForm();

    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['emergencyPickups', 'activePickup', 'totalEarnings', 'todayEarnings', 'todayCompletedCount', 'earningsHistory', 'recentPickups'], preserveScroll: true, preserveState: true });
        }, 2000);
        return () => clearInterval(id);
    }, []);

    const totalTasks = emergencyPickups?.length || 0;
    const hasActive  = !!activePickup;

    const bonusTarget   = 3;
    const bonusProgress = Math.min(todayCompletedCount || 0, bonusTarget);
    const bonusUnlocked = (todayCompletedCount || 0) >= bonusTarget;

    return (
        <DashboardLayout header="Driver Dashboard">
            <Head title="Driver Dashboard" />

            {/* Earnings Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
                {/* Total Earnings */}
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="absolute -top-3 -right-3 opacity-5 text-gray-900">
                        <IndianRupee className="h-20 w-20" />
                    </div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Total Earnings</p>
                    <p className="text-3xl font-extrabold text-gray-900 mt-1">₹{(totalEarnings || 0).toFixed(2)}</p>
                    <p className="text-gray-400 text-xs mt-1">All time</p>
                </div>

                {/* Today's Earnings */}
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="absolute -top-3 -right-3 opacity-5 text-gray-900">
                        <TrendingUp className="h-20 w-20" />
                    </div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Today's Earnings</p>
                    <p className="text-3xl font-extrabold text-gray-900 mt-1">₹{(todayEarnings || 0).toFixed(2)}</p>
                    <p className="text-gray-400 text-xs mt-1">{todayCompletedCount || 0} disposal{(todayCompletedCount || 0) !== 1 ? 's' : ''} today</p>
                </div>

                {/* Daily Bonus Tracker */}
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                        <Zap className="h-4 w-4 text-gray-400" />
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Daily Bonus</p>
                    </div>
                    {bonusUnlocked ? (
                        <p className="text-xl font-extrabold text-gray-900">🎉 +₹100 Unlocked!</p>
                    ) : (
                        <>
                            <p className="text-sm font-semibold text-gray-700">{bonusProgress}/{bonusTarget} disposals</p>
                            <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                                <div
                                    className="h-full bg-gray-800 rounded-full transition-all duration-500"
                                    style={{ width: `${(bonusProgress / bonusTarget) * 100}%` }}
                                />
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{bonusTarget - bonusProgress} more for ₹100 bonus</p>
                        </>
                    )}
                </div>

                {/* Nav button */}
                <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm flex items-center justify-center">
                    {hasActive ? (
                        <Link
                            href={route('driver.route')}
                            className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-700 transition w-full justify-center shadow"
                        >
                            <MapIcon size={16} /> Open Navigation
                        </Link>
                    ) : (
                        <span className="text-gray-400 text-sm text-center">Accept a task below to start navigating</span>
                    )}
                </div>
            </div>

            {/* Active task banner */}
            {activePickup && (
                <div className="mb-8 bg-gray-50 border border-gray-200 rounded-lg p-5 flex justify-between items-center shadow-sm">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Active Task</p>
                        <h2 className="text-lg font-bold text-gray-900">{activePickup.bin?.location_name}</h2>
                        <p className="text-gray-600 text-sm mt-1">
                            {activePickup.weight_kg}kg · {activePickup.waste_type} · Status: <span className="font-bold uppercase">{activePickup.status}</span>
                        </p>
                    </div>
                    <Link
                        href={route('driver.route')}
                        className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-700 transition shadow"
                    >
                        <MapIcon size={16} /> Navigate
                    </Link>
                </div>
            )}

            {/* Emergency Broadcasts */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-red-100 flex items-center justify-between bg-red-50">
                    <h2 className="font-bold text-red-700 flex items-center gap-2">
                        {emergencyPickups?.length > 0 && <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping inline-block" />}
                        Emergency Broadcast Queue
                    </h2>
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-medium">{totalTasks} alerts</span>
                </div>

                {emergencyPickups?.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                        {emergencyPickups.map(bin => {
                            const pct    = Math.round((bin.fill_level / bin.capacity) * 100);
                            const isFull = pct >= 100;
                            const payout = bin.estimated_payout ?? 0;
                            const dist   = bin.distance_to_plant ?? 0;
                            return (
                                <div key={bin.id} className="px-6 py-5 flex items-center gap-4 hover:bg-gray-50 transition">
                                    {/* Severity badge */}
                                    <div className={`flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center font-bold text-lg shadow ${isFull ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-700'}`}>
                                        {isFull ? '!' : '⚠'}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-gray-900">{bin.location_name}</p>
                                        <p className="text-sm mt-0.5 font-medium text-gray-600">
                                            {isFull ? 'OVERFLOW' : 'Near Capacity'}: {bin.fill_level}kg / {bin.capacity}kg ({pct}%)
                                        </p>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            📍 {dist} km to plant &nbsp;·&nbsp; 🗑 {bin.fill_level} kg waste
                                        </p>
                                    </div>

                                    {/* Estimated payout */}
                                    <div className="flex-shrink-0 text-right mr-2">
                                        <p className="text-xs text-gray-400 font-medium">Est. Earning</p>
                                        <p className="text-xl font-extrabold text-gray-900">₹{payout}</p>
                                    </div>

                                    {/* Accept button */}
                                    <button
                                        onClick={() => post(route('driver.accept-bin', bin.id))}
                                        disabled={processing || hasActive}
                                        title={hasActive ? 'Complete your active task first' : 'Accept this pickup'}
                                        className="flex-shrink-0 flex items-center gap-2 bg-gray-900 text-white px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-700 disabled:opacity-40 transition shadow"
                                    >
                                        <Navigation size={14} /> Accept
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="p-10 text-center text-gray-400">
                        <p className="text-4xl mb-3">📡</p>
                        <p className="font-medium">No emergency broadcasts right now.</p>
                        <p className="text-sm mt-1">You'll be notified here when a bin overflows.</p>
                    </div>
                )}
            </div>

            {/* Bottom two-column: Completed Tasks + Earnings Ledger */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Completed Task History */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-800">Completed Task History</h2>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium border border-gray-200">{recentPickups?.length || 0} tasks</span>
                    </div>
                    {recentPickups?.length > 0 ? (
                        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                            {recentPickups.map(pickup => (
                                <div key={pickup.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50">
                                    <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-bold text-sm border border-gray-200">
                                        ✓
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 truncate">{pickup.bin?.location_name || `Bin #${pickup.bin_id}`}</p>
                                        <p className="text-sm text-gray-500 mt-0.5 capitalize">
                                            {pickup.waste_type} · {pickup.weight_kg ? `${pickup.weight_kg}kg` : '—'} · {new Date(pickup.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                                        {pickup.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-10 text-center text-gray-400">
                            <p className="text-3xl mb-2">📋</p>
                            <p className="font-medium">No completed tasks yet.</p>
                        </div>
                    )}
                </div>

                {/* Earnings Ledger */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <IndianRupee className="h-4 w-4 text-gray-500" />
                            Earnings Ledger
                        </h2>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium border border-gray-200">{earningsHistory?.length || 0} entries</span>
                    </div>
                    {earningsHistory?.length > 0 ? (
                        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                            {earningsHistory.map(entry => (
                                <div key={entry.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <p className="font-medium text-gray-900 text-sm">{entry.description}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{new Date(entry.created_at).toLocaleString()}</p>
                                    </div>
                                    <div className="flex-shrink-0 font-extrabold text-base px-3 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-200">
                                        +₹{parseFloat(entry.amount).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-10 text-center text-gray-400 flex flex-col items-center">
                            <IndianRupee className="h-10 w-10 text-gray-300 mb-2" />
                            <p className="font-medium">No earnings yet.</p>
                            <p className="text-sm mt-1">Complete a pickup to start earning!</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
