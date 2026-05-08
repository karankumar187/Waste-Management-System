import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, Link, router } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls, MapRoute } from '@/Components/Map';
import { useState, useEffect, useRef } from 'react';
import { Map as MapIcon, X as XIcon } from 'lucide-react';

function getArrowIcon(modifier) {
    if (!modifier) return '⬆';
    if (modifier.includes('left')) return '←';
    if (modifier.includes('right')) return '→';
    if (modifier.includes('uturn')) return '↩';
    if (modifier.includes('slight left')) return '↖';
    if (modifier.includes('slight right')) return '↗';
    return '⬆';
}

function formatDistance(meters) {
    if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
    return `${Math.round(meters)} m`;
}

function formatDuration(seconds) {
    const mins = Math.round(seconds / 60);
    if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
    return `${mins} min`;
}

export default function CitizenDashboard({ totalPoints, completedPickups, recentPickups, pointsHistory }) {
    const activePickup = recentPickups?.find(p => ['scheduled', 'accepted', 'reached', 'collected'].includes(p.status));
    const mapRef = useRef(null);

    // Auto-refresh every 2 seconds
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['recentPickups', 'completedPickups', 'totalPoints', 'pointsHistory'], preserveScroll: true, preserveState: true });
        }, 2000);
        return () => clearInterval(id);
    }, []);

    const [showMap, setShowMap] = useState(false);
    const [userLocation, setUserLocation] = useState(null);
    const [routeCoords, setRouteCoords] = useState([]);
    const [calculating, setCalculating] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    const [navInfo, setNavInfo] = useState(null); // { instruction, distance, duration, arrow }

    const getBearing = (lng1, lat1, lng2, lat2) => {
        const r = Math.PI / 180;
        const y = Math.sin((lng2 - lng1) * r) * Math.cos(lat2 * r);
        const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lng2 - lng1) * r);
        return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
    };

    const stopNavigation = () => {
        setIsNavigating(false);
        setRouteCoords([]);
        setNavInfo(null);
        setUserLocation(null);
        if (mapRef.current) {
            mapRef.current.flyTo({
                center: [activePickup.bin.longitude, activePickup.bin.latitude],
                zoom: 14, pitch: 0, bearing: 0, duration: 1500
            });
        }
    };

    const calculateRoute = () => {
        if (!activePickup?.bin) return;
        setCalculating(true);
        if (!("geolocation" in navigator)) {
            alert("Geolocation not supported."); setCalculating(false); return;
        }
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const coords = { lng: pos.coords.longitude, lat: pos.coords.latitude };
            setUserLocation(coords);
            try {
                const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords.lng},${coords.lat};${activePickup.bin.longitude},${activePickup.bin.latitude}?overview=full&geometries=geojson&steps=true`);
                const data = await res.json();
                if (data.routes?.length > 0) {
                    const route = data.routes[0];
                    setRouteCoords(route.geometry.coordinates);
                    setIsNavigating(true);

                    const bearing = route.geometry.coordinates.length > 1
                        ? getBearing(...route.geometry.coordinates[0], ...route.geometry.coordinates[1])
                        : getBearing(coords.lng, coords.lat, activePickup.bin.longitude, activePickup.bin.latitude);

                    // Parse first navigation instruction
                    let arrow = '⬆', instruction = 'Head towards the destination';
                    const steps = route.legs?.[0]?.steps;
                    if (steps?.length > 1) {
                        const first = steps[0];
                        const next = steps[1];
                        const mod = next.maneuver?.modifier || '';
                        arrow = getArrowIcon(mod);
                        instruction = `In ${formatDistance(first.distance)}, turn ${mod.replace('-', ' ')}${next.name ? ' onto ' + next.name : ''}`;
                    }

                    setNavInfo({
                        instruction,
                        arrow,
                        distance: formatDistance(route.distance),
                        duration: formatDuration(route.duration)
                    });

                    mapRef.current?.flyTo({ center: [coords.lng, coords.lat], zoom: 18, pitch: 62, bearing, duration: 2500 });
                }
            } catch (e) { console.error(e); }
            setCalculating(false);
        }, (err) => {
            console.error(err);
            alert("Please enable location services.");
            setCalculating(false);
        });
    };

    return (
        <DashboardLayout header="Citizen Dashboard">
            <Head title="Citizen Dashboard" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 text-gray-900">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    </div>
                    <h3 className="text-gray-500 text-sm font-bold uppercase tracking-wider relative z-10">Eco Points Balance</h3>
                    <p className="text-4xl font-extrabold text-gray-900 mt-2 relative z-10">{totalPoints || 0} <span className="text-xl font-semibold text-gray-500">pts</span></p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-gray-500 text-sm font-medium">Completed Pickups</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{completedPickups || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm flex items-center justify-center">
                    <Link href={route('citizen.request-pickup')} className="bg-gray-900 text-white px-6 py-3 rounded-md font-bold hover:bg-gray-700 transition-colors shadow flex items-center gap-2 justify-center w-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Request Pickup
                    </Link>
                </div>
            </div>

            {activePickup?.bin && showMap && (
                <div className={`rounded-xl overflow-hidden mb-8 shadow-lg border ${isNavigating ? 'border-emerald-700' : 'border-emerald-200'}`}>
                    {/* Header */}
                    <div className={`px-6 py-4 flex justify-between items-center ${isNavigating ? 'bg-gray-950' : 'bg-emerald-50 border-b border-emerald-100'}`}>
                        <div>
                            <h2 className={`font-bold flex items-center gap-2 ${isNavigating ? 'text-emerald-400' : 'text-emerald-900'}`}>
                                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                {isNavigating ? 'Navigating to Bin' : `Pickup ${activePickup.status.toUpperCase()}`}
                            </h2>
                            <p className={`text-sm mt-1 ${isNavigating ? 'text-gray-400' : 'text-emerald-700'}`}>
                                {activePickup.weight_kg}kg · {activePickup.waste_type} · {activePickup.bin.location_name}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {isNavigating && (
                                <button onClick={stopNavigation} className="bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-700 transition">
                                    ✕ Stop
                                </button>
                            )}
                            <button onClick={calculateRoute} disabled={calculating}
                                className={`px-4 py-2 rounded text-sm font-medium transition disabled:opacity-50 ${isNavigating ? 'bg-emerald-700 text-white hover:bg-emerald-600' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}>
                                {calculating ? '⟳ Locating...' : isNavigating ? '⟳ Recalculate' : '▶ Navigate to Bin'}
                            </button>
                        </div>
                    </div>

                    {/* Navigation instruction bar */}
                    {isNavigating && navInfo && (
                        <div className="bg-gray-900 px-5 py-4 flex items-center gap-5 border-b border-gray-800">
                            {/* Arrow box */}
                            <div className="flex-shrink-0 w-14 h-14 bg-emerald-500 rounded-xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                                {navInfo.arrow}
                            </div>
                            {/* Instruction */}
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-bold text-lg leading-tight truncate">{navInfo.instruction}</p>
                                <p className="text-gray-400 text-sm mt-0.5">Follow the green route on the map</p>
                            </div>
                            {/* ETA info */}
                            <div className="flex-shrink-0 text-right">
                                <p className="text-emerald-400 font-bold text-lg">{navInfo.duration}</p>
                                <p className="text-gray-400 text-sm">{navInfo.distance}</p>
                            </div>
                        </div>
                    )}

                    {/* Map */}
                    <div className={`w-full relative transition-all duration-500 ${isNavigating ? 'h-[480px]' : 'h-[360px]'}`}>
                        <Map
                            ref={mapRef}
                            theme={isNavigating ? "dark" : "light"}
                            viewport={{ center: [activePickup.bin.longitude, activePickup.bin.latitude], zoom: 14 }}
                            className="w-full h-full"
                        >
                            <MapControls position="bottom-right" showLocate showZoom showCompass />

                            {routeCoords.length > 0 && (
                                <>
                                    {/* Route glow / halo */}
                                    <MapRoute coordinates={routeCoords} color="#064e3b" width={10} opacity={0.4} />
                                    {/* Main route */}
                                    <MapRoute coordinates={routeCoords} color="#10b981" width={5} />
                                </>
                            )}

                            {/* User location dot */}
                            {userLocation && (
                                <MapMarker longitude={userLocation.lng} latitude={userLocation.lat}>
                                    <MarkerContent>
                                        <div className="relative">
                                            <div className="absolute -inset-2 bg-blue-500 rounded-full opacity-30 animate-ping" />
                                            <div className="w-5 h-5 bg-blue-500 rounded-full border-2 border-white shadow-lg" />
                                        </div>
                                    </MarkerContent>
                                    <MarkerPopup><div className="text-sm font-semibold">📍 Your Location</div></MarkerPopup>
                                </MapMarker>
                            )}

                            {/* Bin marker */}
                            <MapMarker longitude={activePickup.bin.longitude} latitude={activePickup.bin.latitude}>
                                <MarkerContent>
                                    <div className="relative">
                                        <div className="absolute -inset-1 bg-emerald-400 rounded-full opacity-40 animate-pulse" />
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-3 border-white bg-emerald-500 text-white font-black text-base shadow-xl">
                                            🗑
                                        </div>
                                    </div>
                                </MarkerContent>
                                <MarkerPopup>
                                    <div className="text-sm font-bold">{activePickup.bin.location_name}</div>
                                    <div className="text-xs text-gray-500 mt-0.5">Pickup Destination</div>
                                </MarkerPopup>
                            </MapMarker>
                        </Map>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-800">All Pickups</h2>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">{recentPickups?.length || 0} total</span>
                    </div>
                    {recentPickups?.length > 0 ? (
                        <div className="divide-y divide-gray-200 max-h-[480px] overflow-y-auto">
                            {recentPickups.map((pickup) => {
                                const isActive = ['scheduled', 'accepted', 'reached', 'collected'].includes(pickup.status);
                                return (
                                    <div key={pickup.id} className={`px-6 py-4 flex items-center gap-4 hover:bg-gray-50 ${isActive ? 'bg-blue-50/40' : ''}`}>
                                        {/* Text info */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900">
                                                {pickup.waste_type.charAt(0).toUpperCase() + pickup.waste_type.slice(1)} Waste
                                                {pickup.weight_kg && <span className="ml-2 text-gray-400 font-normal text-sm">· {pickup.weight_kg} kg</span>}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Bin: {pickup.bin?.location_name || 'N/A'} · {new Date(pickup.created_at).toLocaleDateString()}
                                            </p>
                                            {pickup.driver && (
                                                <p className="text-xs text-blue-600 mt-0.5 font-medium">
                                                    🚚 Driver: {pickup.driver.name}
                                                </p>
                                            )}
                                        </div>
                                        {/* Map icon button (only for active pickups with a bin) */}
                                        {isActive && pickup.bin && (
                                            <button
                                                onClick={() => setShowMap(v => !v)}
                                                title={showMap ? 'Hide Map' : 'Show Map'}
                                                className={`flex-shrink-0 p-2 rounded-lg transition ${
                                                    showMap
                                                        ? 'bg-gray-900 text-white shadow-md'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                            >
                                                {showMap ? <XIcon size={16} /> : <MapIcon size={16} />}
                                            </button>
                                        )}
                                        {/* Status badge */}
                                        <span className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                                            {pickup.status}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500 text-sm">No recent pickups found.</div>
                    )}
                </div>

                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.381z" clipRule="evenodd" />
                            </svg>
                            Points History
                        </h2>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium border border-gray-200">{pointsHistory?.length || 0} entries</span>
                    </div>
                    {pointsHistory?.length > 0 ? (
                        <div className="divide-y divide-gray-100 max-h-[480px] overflow-y-auto">
                            {pointsHistory.map((point) => (
                                <div key={point.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                    <div>
                                        <p className="font-medium text-gray-900">{point.reason}</p>
                                        <p className="text-sm text-gray-500">{new Date(point.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <div className="flex-shrink-0 text-gray-800 font-bold text-base bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                                        +{point.points} pts
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500 text-sm flex-1 flex flex-col justify-center items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            No points earned yet.<br/>Request a pickup to start earning!
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
