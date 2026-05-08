import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MapControls } from '@/Components/Map';
import { useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const chartData = [
    { day: 'Mon', actual: 400, predicted: 420 },
    { day: 'Tue', actual: 300, predicted: 340 },
    { day: 'Wed', actual: 550, predicted: 500 },
    { day: 'Thu', actual: 450, predicted: 480 },
    { day: 'Fri', actual: 700, predicted: 750 },
    { day: 'Sat', actual: null, predicted: 850 },
    { day: 'Sun', actual: null, predicted: 600 },
];

export default function Predictions({ bins }) {
    const [predictions, setPredictions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const generatePredictions = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.post(route('admin.predictions.generate'));
            setPredictions(response.data.predictions);
        } catch (err) {
            setError(err.response?.data?.error || 'An error occurred while communicating with the AI.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout header="AI Prediction Dashboard">
            <Head title="AI Predictions" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-6">
                    <h2 className="font-semibold text-gray-800 mb-4">Waste Forecast (Next 7 Days)</h2>
                    <div className="h-64 flex items-center justify-center bg-white rounded w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#f3f4f6', strokeWidth: 2 }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px' }} />
                                <Line type="monotone" dataKey="actual" name="Actual (kg)" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="predicted" name="Predicted (kg)" stroke="#9ca3af" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden p-6">
                    <h2 className="font-semibold text-gray-800 mb-4">High-Waste Hotspots (Heatmap)</h2>
                    <div className="h-64 flex flex-col relative overflow-hidden rounded">
                        <Map 
                            viewport={{ center: [75.696, 31.254], zoom: 14 }} 
                            className="w-full h-full"
                        >
                            <MapControls position="bottom-right" />
                            
                            {/* Real Bins Heatmap representation */}
                            {bins?.map(bin => {
                                // Determine the max pickups dynamically to scale the heatmap
                                const maxPickups = Math.max(...bins.map(b => b.pickups_count || 0), 1);
                                const usageCount = bin.pickups_count || 0;
                                const usageIntensity = (usageCount / maxPickups) * 100;
                                
                                // Determine size and color intensity based on usage intensity
                                const sizeClass = usageIntensity >= 90 ? 'h-16 w-16 blur-lg' : 
                                                  usageIntensity >= 60 ? 'h-12 w-12 blur-md' : 
                                                  usageIntensity >= 20 ? 'h-8 w-8 blur-sm' : 'h-6 w-6 blur-sm';
                                const colorClass = usageIntensity >= 90 ? 'bg-red-600/50' : 
                                                   usageIntensity >= 60 ? 'bg-orange-500/40' : 
                                                   usageIntensity >= 20 ? 'bg-yellow-400/30' : 'bg-emerald-400/30';
                                                   
                                return (
                                    <MapMarker key={bin.id} longitude={Number(bin.longitude)} latitude={Number(bin.latitude)}>
                                        <MarkerContent>
                                            <div className={`${sizeClass} rounded-full ${colorClass} pointer-events-none transition-all duration-1000`} title={`Usage: ${usageCount} users/pickups`} />
                                        </MarkerContent>
                                    </MapMarker>
                                );
                            })}
                        </Map>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        Zone-by-Zone Forecasts 
                        <span className="text-xs bg-purple-100 text-purple-700 font-bold px-2 py-0.5 rounded-full border border-purple-200">Powered by Groq AI</span>
                    </h2>
                    <button 
                        onClick={generatePredictions}
                        disabled={loading}
                        className="text-xs bg-gray-900 text-white px-3 py-1.5 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition"
                    >
                        {loading ? '🧠 AI is Thinking...' : 'Trigger New Prediction'}
                    </button>
                </div>
                
                {error && (
                    <div className="p-4 bg-red-50 text-red-600 text-sm font-medium border-b border-red-100">
                        🚨 {error}
                    </div>
                )}

                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service Zone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Fill Rate</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Predicted Spike</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action Recommended</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {predictions ? (
                            predictions.length > 0 ? (
                                predictions.map((pred, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{pred.zone}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pred.current_fill_rate}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-semibold">{pred.predicted_spike}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-700">{pred.action_recommended}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">
                                        AI returned an empty forecast. No active bins might be available.
                                    </td>
                                </tr>
                            )
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center">
                                    <div className="text-gray-400 text-sm flex flex-col items-center">
                                        <span className="text-4xl mb-2">🔮</span>
                                        Click "Trigger New Prediction" to let Groq Llama-3 analyze your active bins.
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </DashboardLayout>
    );
}
