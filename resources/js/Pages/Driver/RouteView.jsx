import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls, MapRoute } from '@/Components/Map';
import { useState, useRef, useEffect } from 'react';
import { X as XIcon } from 'lucide-react';

function getArrowIcon(modifier) {
    if (!modifier) return '⬆';
    if (modifier.includes('sharp left') || modifier.includes('uturn')) return '↩';
    if (modifier.includes('left')) return '←';
    if (modifier.includes('sharp right')) return '↪';
    if (modifier.includes('right')) return '→';
    if (modifier.includes('slight left')) return '↖';
    if (modifier.includes('slight right')) return '↗';
    return '⬆';
}

function formatDistance(m) {
    return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
}
function formatDuration(s) {
    const mins = Math.round(s / 60);
    return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;
}

export default function RouteView({ activePickup, wastePlant, driverLocation }) {
    const { post, processing } = useForm();
    const mapRef = useRef(null);

    const [userLocation, setUserLocation] = useState(null);
    const [routeCoords, setRouteCoords] = useState([]);
    const [isNavigating, setIsNavigating] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const [navInfo, setNavInfo] = useState(null);

    // Auto-refresh every 2 seconds
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['activePickup'], preserveScroll: true, preserveState: true });
        }, 2000);
        return () => clearInterval(id);
    }, []);

    const isReached = activePickup?.status === 'reached';
    const isCollected = activePickup?.status === 'collected';

    // Auto-navigate to waste plant as soon as garbage is marked collected
    useEffect(() => {
        if (isCollected) {
            // Small delay so the page has re-rendered with the new destination
            const t = setTimeout(() => calculateRoute(), 800);
            return () => clearTimeout(t);
        }
    }, [isCollected]);

    // Destination: before collected → bin; after collected → waste plant
    const destination = isCollected
        ? { lng: wastePlant?.lng, lat: wastePlant?.lat, label: 'Waste Management Plant', icon: '🏭' }
        : { lng: activePickup?.bin?.longitude, lat: activePickup?.bin?.latitude, label: activePickup?.bin?.location_name, icon: '🗑' };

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
        mapRef.current?.flyTo({ center: [destination.lng, destination.lat], zoom: 13, pitch: 0, bearing: 0, duration: 1500 });
    };

    const calculateRoute = () => {
        if (!destination.lng || !destination.lat) return;
        setCalculating(true);
        if (!("geolocation" in navigator)) { alert("Geolocation not supported."); setCalculating(false); return; }

        navigator.geolocation.getCurrentPosition(async (pos) => {
            const coords = { lng: pos.coords.longitude, lat: pos.coords.latitude };
            setUserLocation(coords);
            try {
                const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords.lng},${coords.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`);
                const data = await res.json();
                if (data.routes?.length > 0) {
                    const route = data.routes[0];
                    setRouteCoords(route.geometry.coordinates);
                    setIsNavigating(true);

                    const c = route.geometry.coordinates;
                    const bearing = c.length > 1 ? getBearing(c[0][0], c[0][1], c[1][0], c[1][1]) : getBearing(coords.lng, coords.lat, destination.lng, destination.lat);

                    let arrow = '⬆', instruction = 'Head towards destination';
                    const steps = route.legs?.[0]?.steps;
                    if (steps?.length > 1) {
                        const mod = steps[1].maneuver?.modifier || '';
                        arrow = getArrowIcon(mod);
                        instruction = `In ${formatDistance(steps[0].distance)}, turn ${mod.replace('-', ' ')}${steps[1].name ? ' onto ' + steps[1].name : ''}`;
                    }
                    setNavInfo({ instruction, arrow, distance: formatDistance(route.distance), duration: formatDuration(route.duration) });

                    mapRef.current?.flyTo({ center: [coords.lng, coords.lat], zoom: 18, pitch: 62, bearing, duration: 2500 });
                }
            } catch (e) { console.error(e); }
            setCalculating(false);
        }, (err) => { console.error(err); alert("Enable location services."); setCalculating(false); });
    };

    if (!activePickup) {
        return (
            <DashboardLayout header="My Route">
                <Head title="My Route" />
                <div className="bg-white p-10 rounded-xl border border-gray-200 text-center text-gray-500 shadow-sm">
                    <p className="text-5xl mb-4">🗺</p>
                    <p className="text-lg font-medium mb-2">No active route</p>
                    <p className="text-sm mb-6">Accept an emergency pickup from your dashboard to start navigating.</p>
                    <Link href={route('dashboard')} className="bg-gray-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition">
                        ← Back to Dashboard
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout header="My Optimized Route">
            <Head title="My Route" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Current Task</p>
                        <div className={`p-4 rounded-lg border ${isReached ? 'border-emerald-200 bg-emerald-50' : 'border-blue-200 bg-blue-50'} mb-6`}>
                            <h3 className="font-bold text-gray-900">{activePickup.bin?.location_name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{activePickup.weight_kg}kg · {activePickup.waste_type} waste</p>
                            <span className={`mt-2 inline-block px-2 py-0.5 rounded text-xs font-semibold ${isReached ? 'bg-emerald-200 text-emerald-800' : 'bg-blue-200 text-blue-800'}`}>
                                {activePickup.status.toUpperCase()}
                            </span>
                        </div>

                        {/* Route steps */}
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Route Sequence</p>
                        <div className="space-y-3">
                            {/* Step 1 */}
                            <div className={`flex gap-3 items-start p-3 rounded-lg border ${!isReached ? 'border-blue-300 bg-blue-50' : 'border-green-200 bg-green-50'}`}>
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white ${!isReached ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}>
                                    {isReached ? '✓' : '1'}
                                </div>
                                <div>
                                    <p className="font-semibold text-sm text-gray-900">Go to Bin</p>
                                    <p className="text-xs text-gray-500">{activePickup.bin?.location_name}</p>
                                </div>
                            </div>
                            {/* Step 2 */}
                            <div className={`flex gap-3 items-start p-3 rounded-lg border ${isReached ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-gray-50 opacity-60'}`}>
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white ${isReached ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}>
                                    2
                                </div>
                                <div>
                                    <p className="font-semibold text-sm text-gray-900">Deliver to Plant</p>
                                    <p className="text-xs text-gray-500">Waste management plant</p>
                                </div>
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="mt-6 space-y-2">
                            {!isReached && !isCollected && (
                                <button onClick={() => post(route('driver.reached-pickup', activePickup.id))} disabled={processing}
                                    className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50">
                                    📍 Mark Reached at Bin
                                </button>
                            )}
                            {isReached && (
                                <button onClick={() => post(route('driver.collected-pickup', activePickup.id))} disabled={processing}
                                    className="w-full bg-orange-500 text-white px-4 py-3 rounded-lg font-bold hover:bg-orange-600 transition disabled:opacity-50">
                                    🗑 Mark Garbage Collected
                                </button>
                            )}
                            {isCollected && (
                                <button onClick={() => post(route('driver.complete-pickup', activePickup.id))} disabled={processing}
                                    className="w-full bg-emerald-600 text-white px-4 py-3 rounded-lg font-bold hover:bg-emerald-700 transition disabled:opacity-50">
                                    🏭 Complete Disposal at Plant
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Map panel */}
                <div className="lg:col-span-2">
                    <div className={`rounded-xl overflow-hidden shadow-lg border ${isNavigating ? 'border-emerald-700' : 'border-gray-200'}`}>
                        {/* Map header */}
                        <div className={`px-5 py-4 flex justify-between items-center ${isNavigating ? 'bg-gray-950' : 'bg-gray-50 border-b border-gray-200'}`}>
                            <div>
                                <p className={`font-bold ${isNavigating ? 'text-emerald-400' : 'text-gray-800'}`}>
                                    {isNavigating ? 'Navigating' : 'Route Map'} → {destination.label}
                                </p>
                                {!isNavigating && <p className="text-gray-400 text-xs mt-0.5">Click Navigate to get turn-by-turn directions</p>}
                            </div>
                            <div className="flex gap-2">
                                {isNavigating && (
                                    <button onClick={stopNavigation} className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700">
                                        <XIcon size={14} className="inline mr-1" />Stop
                                    </button>
                                )}
                                <button onClick={calculateRoute} disabled={calculating}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition disabled:opacity-50 ${isNavigating ? 'bg-emerald-700 text-white hover:bg-emerald-600' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
                                    {calculating ? '⟳ Locating...' : isNavigating ? '⟳ Recalculate' : '▶ Navigate'}
                                </button>
                            </div>
                        </div>

                        {/* Nav instruction bar */}
                        {isNavigating && navInfo && (
                            <div className="bg-gray-900 px-5 py-4 flex items-center gap-5 border-b border-gray-800">
                                <div className="flex-shrink-0 w-14 h-14 bg-emerald-500 rounded-xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                                    {navInfo.arrow}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-bold text-lg leading-tight truncate">{navInfo.instruction}</p>
                                    <p className="text-gray-400 text-sm mt-0.5">Follow the green route</p>
                                </div>
                                <div className="flex-shrink-0 text-right">
                                    <p className="text-emerald-400 font-bold text-lg">{navInfo.duration}</p>
                                    <p className="text-gray-400 text-sm">{navInfo.distance}</p>
                                </div>
                            </div>
                        )}

                        {/* Map */}
                        <div className={`w-full transition-all duration-500 ${isNavigating ? 'h-[480px]' : 'h-[420px]'}`}>
                            <Map
                                ref={mapRef}
                                theme={isNavigating ? 'dark' : 'light'}
                                viewport={{ center: [destination.lng || 75.67, destination.lat || 31.27], zoom: 13 }}
                                className="w-full h-full"
                            >
                                <MapControls position="bottom-right" showLocate showZoom showCompass />

                                {routeCoords.length > 0 && (
                                    <>
                                        <MapRoute coordinates={routeCoords} color="#064e3b" width={10} opacity={0.35} />
                                        <MapRoute coordinates={routeCoords} color="#10b981" width={5} />
                                    </>
                                )}

                                {/* User dot */}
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

                                {/* Bin marker (always shown) */}
                                {activePickup.bin?.longitude && (
                                    <MapMarker longitude={activePickup.bin.longitude} latitude={activePickup.bin.latitude}>
                                        <MarkerContent>
                                            <div className="relative">
                                                <div className="absolute -inset-1 bg-red-400 rounded-full opacity-40 animate-pulse" />
                                                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 border-white font-black text-base shadow-xl ${isReached ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                                                    🗑
                                                </div>
                                            </div>
                                        </MarkerContent>
                                        <MarkerPopup>
                                            <div className="text-sm font-bold">{activePickup.bin?.location_name}</div>
                                            <div className="text-xs text-gray-500">{isReached ? 'Collected ✓' : 'Pickup Point'}</div>
                                        </MarkerPopup>
                                    </MapMarker>
                                )}

                                {/* Waste plant marker (shown after reached) */}
                                {isReached && wastePlant?.lng && (
                                    <MapMarker longitude={wastePlant.lng} latitude={wastePlant.lat}>
                                        <MarkerContent>
                                            <div className="relative">
                                                <div className="absolute -inset-1 bg-purple-400 rounded-full opacity-40 animate-pulse" />
                                                <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-white bg-purple-600 text-white font-black text-base shadow-xl">
                                                    🏭
                                                </div>
                                            </div>
                                        </MarkerContent>
                                        <MarkerPopup>
                                            <div className="text-sm font-bold">Waste Plant</div>
                                            <div className="text-xs text-gray-500">Disposal Destination</div>
                                        </MarkerPopup>
                                    </MapMarker>
                                )}
                            </Map>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
