import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ROOT_URL } from '../utils/constants';

const sidebarItems: any = {
    buyer: [
        { name: 'Dashboard', emoji: '🏠', path: '/dashboard/buyer' },
        { name: 'AI Scanner', emoji: '📸', path: '/ai-detection' },
        { name: 'Marketplace', emoji: '🐾', path: '/marketplace' },
        { name: 'Saved Pets', emoji: '❤️', path: '/saved-pets' },
        { name: 'Doctors', emoji: '🩺', path: '/doctors' },
        { name: 'Spas', emoji: '✂️', path: '/spas' },
        { name: 'Appointments', emoji: '📅', path: '/appointments' },
        { name: 'My Orders', emoji: '🛒', path: '/orders' },
        { name: 'My Pets', emoji: '🐕', path: '/my-pets' },
        { name: 'My Reviews', emoji: '⭐', path: '/reviews' },
        { name: 'Transactions', emoji: '💳', path: '/transactions/buyer' },
        { name: 'Messages', emoji: '💬', path: '/messages' },
    ],
    seller: [
        { name: 'Dashboard', emoji: '🏠', path: '/dashboard/seller' },
        { name: 'My Listings', emoji: '🏪', path: '/seller/listings' },
        { name: 'Add Listing', emoji: '➕', path: '/seller/add-listing' },
        { name: 'Marketplace', emoji: '🛍️', path: '/marketplace' },
        { name: 'My Pets', emoji: '🐕', path: '/seller/my-pets' },
        { name: 'My Orders', emoji: '🛒', path: '/seller/orders' },
        { name: 'Doctors', emoji: '🩺', path: '/seller/doctors' },
        { name: 'Spas', emoji: '✂️', path: '/seller/spas' },
        { name: 'Appointments', emoji: '📅', path: '/seller/appointments' },
        { name: 'My Reviews', emoji: '⭐', path: '/reviews' },
        { name: 'Transactions', emoji: '💳', path: '/transactions/seller' },
        { name: 'Messages', emoji: '💬', path: '/messages' },
    ],
    doctor: [
        { name: 'Dashboard', emoji: '🏠', path: '/dashboard/doctor' },
        { name: 'Appointments', emoji: '📅', path: '/doctor/appointments' },
        { name: 'Marketplace', emoji: '🛍️', path: '/marketplace' },
        { name: 'My Pets', emoji: '🐕', path: '/my-pets' },
        { name: 'My Reviews', emoji: '⭐', path: '/reviews' },
        { name: 'Transactions', emoji: '💳', path: '/transactions/doctor' },
        { name: 'Messages', emoji: '💬', path: '/messages' },
    ],
    spa: [
        { name: 'Dashboard', emoji: '🏠', path: '/dashboard/spa' },
        { name: 'Bookings', emoji: '📅', path: '/spa/bookings' },
        { name: 'Marketplace', emoji: '🛍️', path: '/marketplace' },
        { name: 'My Pets', emoji: '🐕', path: '/my-pets' },
        { name: 'My Reviews', emoji: '⭐', path: '/reviews' },
        { name: 'Transactions', emoji: '💳', path: '/transactions/spa' },
        { name: 'Messages', emoji: '💬', path: '/messages' },
    ],
};

const accountItems = [
    { name: 'Settings', emoji: '⚙️', path: '/settings' },
];

const roleColors: any = {
    buyer: { color: '#FF8C00', bg: 'linear-gradient(135deg, #FF8C00, #FFA500)', glow: 'rgba(255,140,0,0.15)' },
    seller: { color: '#ec4899', bg: 'linear-gradient(135deg, #ec4899, #f43f5e)', glow: 'rgba(236,72,153,0.15)' },
    doctor: { color: '#10b981', bg: 'linear-gradient(135deg, #10b981, #14b8a6)', glow: 'rgba(16,185,129,0.15)' },
    spa: { color: '#f59e0b', bg: 'linear-gradient(135deg, #f59e0b, #f97316)', glow: 'rgba(245,158,11,0.15)' },
};

const roleEmoji: any = { buyer: '🐾', seller: '🏪', doctor: '🩺', spa: '✂️' };

export const Shell = ({ children, role = 'buyer' }: { children: React.ReactNode; role?: string }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [scrolled, setScrolled] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<string>('Detecting...');
    const [isLocating, setIsLocating] = useState(false);
    const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
    const [lastSync, setLastSync] = useState<string | null>(null);
    const navigate = useNavigate();
    const location = useLocation();

    const rc = roleColors[role] || roleColors.buyer;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        
        // Initial location detection
        detectLocation();
        
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const detectLocation = () => {
        if (!navigator.geolocation) {
            fallbackToIP();
            return;
        }

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude, accuracy } = pos.coords;
                console.log(`[Location] GPS Fixed: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (Accuracy: ${accuracy}m)`);
                
                try {
                    // Using zoom=18 for high specificity in address components
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1&zoom=18&accept-language=en`);
                    const data = await res.json();
                    const a = data.address;

                    // Enhanced anomaly detection (e.g. browser defaults to Korea)
                    if (a && (a.country === 'South Korea' || a.country_code === 'kr')) {
                        const userRaw = localStorage.getItem('user');
                        const user = userRaw ? JSON.parse(userRaw) : {};
                        if (user.phone?.match(/^[6789]/) || user.address?.includes('India')) {
                            console.warn("[Location] Suspect Korea GPS (Default). Falling back to IP.");
                            fallbackToIP();
                            return;
                        }
                    }

                    // Precise Address Logic for "Perfect Accuracy"
                    // Prioritize specific local area over city
                    const locality = a?.neighbourhood || a?.suburb || a?.residential || a?.road || a?.pedestrian || '';
                    const mainCity = a?.city || a?.town || a?.village || a?.city_district || '';
                    const state = a?.state || '';
                    
                    let displayLabel = '';
                    if (locality && mainCity) {
                        displayLabel = `${locality}, ${mainCity}`;
                    } else if (locality) {
                        displayLabel = `${locality}, ${state}`;
                    } else {
                        displayLabel = mainCity || state || 'India';
                    }
                    
                    // Show a bit more if everything is missing
                    if (displayLabel.length < 3) displayLabel = data.display_name?.split(',')[0] || 'My Location';
                    
                    setCurrentLocation(displayLabel);
                    // Still push the full detailed address to the backend for seller deliveries etc.
                    updateUserLocation(latitude, longitude, displayLabel, data.display_name || displayLabel);
                } catch (e) {
                    console.error("[Location] Geocoding Error:", e);
                    fallbackToIP();
                } finally {
                    setIsLocating(false);
                }
            },
            (err) => {
                console.warn(`[Location] GPS Failed: ${err.message}. Code: ${err.code}. Falling back to IP.`);
                fallbackToIP();
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const fallbackToIP = async () => {
        try {
            // Priority 1: ipapi.co
            const res = await fetch('https://ipapi.co/json/');
            const data = await res.json();
            
            if (data.city && data.country_code !== 'KR') {
                const city = data.city;
                setCurrentLocation(city);
                updateUserLocation(data.latitude, data.longitude, city, `${city}, ${data.region}, ${data.country_name}`);
            } else {
                 // Priority 2: ip-api.com
                 const res2 = await fetch('http://ip-api.com/json'); // Note: some browsers block http if site is https, but useful for local
                 const data2 = await res2.json();
                 if (data2.city && data2.countryCode !== 'KR') {
                    setCurrentLocation(data2.city);
                    updateUserLocation(data2.lat, data2.lon, data2.city, `${data2.city}, ${data2.regionName}, ${data2.country}`);
                 } else {
                     // Last Resort: Fallback to India Generic
                     setCurrentLocation('India');
                 }
            }
        } catch (err) {
            console.error("[Location] All IP Fallbacks Failed:", err);
            setCurrentLocation('Select Location');
        }
    };

    const updateUserLocation = async (lat: number, lng: number, city: string, fullAddr: string) => {
        const userRaw = localStorage.getItem('user');
        if (!userRaw) return;
        
        const user = JSON.parse(userRaw);
        
        // Only update if significant change or initial detection
        if (user.city === city && Math.abs((user.latitude || 0) - lat) < 0.0001) {
            return; 
        }

        const updated = { 
            ...user, 
            latitude: lat, 
            longitude: lng, 
            city: city, 
            address: user.address || fullAddr,
            // Ensure no loss of role specific data
            upi_id: user.upi_id || ''
        };
        localStorage.setItem('user', JSON.stringify(updated));
        
        // Sync to Backend for App Parity
        setSyncStatus('syncing');
        try {
            const apiRole = role === 'spa' || role === 'spa_owner' ? 'SPA_OWNER' : role.toUpperCase();
            const res = await fetch(`${ROOT_URL}user_profile.php?action=update&role=${apiRole}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.user_id,
                    latitude: lat,
                    longitude: lng,
                    address: updated.address,
                    full_name: user.full_name,
                    phone: user.phone,
                    upi_id: updated.upi_id
                })
            });
            const syncResult = await res.json();
            if (syncResult.success) {
                console.log("[Backend] Profile & Location Sync Successful.");
                setSyncStatus('synced');
                setLastSync(new Date().toLocaleTimeString());
                setTimeout(() => setSyncStatus('idle'), 3000);
            } else {
                console.warn("[Backend] Sync Warning:", syncResult.message);
                setSyncStatus('error');
            }
        } catch (err) {
            console.error("[Backend] Sync Failed (Connection Issue):", err);
            setSyncStatus('error');
        }

        window.dispatchEvent(new CustomEvent('locationUpdated', { detail: updated }));
    };

    const SidebarLink = ({ item }: { item: any }) => {
        const active = location.pathname === item.path;
        const [hovered, setHovered] = useState(false);
        return (
            <Link
                to={item.path}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '13px 16px',
                    borderRadius: '14px',
                    textDecoration: 'none',
                    background: active ? rc.bg : hovered ? 'rgba(255,255,255,0.04)' : 'transparent',
                    color: active ? 'white' : hovered ? 'rgba(255,255,255,0.8)' : 'rgba(148,163,184,0.7)',
                    fontSize: '14px', fontWeight: '700',
                    transition: 'all 0.25s ease',
                    position: 'relative',
                    boxShadow: active ? `0 8px 24px -6px ${rc.color}60` : 'none',
                    border: active ? 'none' : '1px solid transparent',
                    marginBottom: '2px',
                }}
            >
                <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.emoji}</span>
                <span style={{ letterSpacing: '0.01em' }}>{item.name}</span>
                {active && <span style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(255,255,255,0.5)', flexShrink: 0 }} />}
            </Link>
        );
    };

    return (
        <div style={{
            display: 'flex', minHeight: '100vh',
            background: 'linear-gradient(135deg, #F8FAFF 0%, #FAFBFF 100%)',
            fontFamily: "'Outfit', 'Inter', system-ui, sans-serif",
        }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                * { box-sizing: border-box; margin: 0; padding: 0; }
                input::placeholder { color: rgba(148,163,184,0.5) !important; }
                ::-webkit-scrollbar { width: 6px; }
                ::-webkit-scrollbar-track { background: transparent; }
                ::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.2); border-radius: 10px; }
                ::-webkit-scrollbar-thumb:hover { background: rgba(148,163,184,0.4); }
            `}</style>

            {/* Sidebar */}
            <AnimatePresence mode="wait">
                {sidebarOpen && (
                    <motion.aside
                        initial={{ x: -280, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -280, opacity: 0 }}
                        transition={{ type: 'spring', damping: 24, stiffness: 200 }}
                        style={{
                            width: '280px',
                            minHeight: '100vh',
                            background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
                            borderRight: '1px solid rgba(255,255,255,0.05)',
                            flexShrink: 0,
                            position: 'sticky',
                            top: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            zIndex: 100,
                            boxShadow: '8px 0 32px rgba(0,0,0,0.2)',
                            overflowY: 'auto',
                        }}
                    >
                        <div style={{ position: 'absolute', top: '-30%', right: '-50%', width: '300px', height: '300px', background: `radial-gradient(circle, ${rc.glow} 0%, transparent 70%)`, borderRadius: '50%', pointerEvents: 'none', animation: 'pulse 6s ease infinite' }} />

                        {/* Logo */}
                        <div style={{ padding: '28px 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', boxShadow: `0 12px 24px -6px ${rc.color}60`, flexShrink: 0 }}>
                                    {roleEmoji[role]}
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: '900', color: 'white', letterSpacing: '-0.03em', lineHeight: 1.1 }}>PetNexa</div>
                                <button onClick={() => setSidebarOpen(false)} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(148,163,184,0.4)', fontSize: '20px', lineHeight: 1, padding: '4px' }}>✕</button>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div style={{ flex: 1, padding: '20px 16px', overflowY: 'auto' }}>
                            <div style={{ fontSize: '9px', fontWeight: '800', color: 'rgba(100,116,139,0.6)', letterSpacing: '0.3em', textTransform: 'uppercase', padding: '0 8px', marginBottom: '12px' }}>Operations</div>
                            {sidebarItems[role]?.map((item: any) => (
                                <SidebarLink key={item.path} item={item} />
                            ))}

                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.04)', margin: '24px 0 16px' }} />
                            <div style={{ fontSize: '9px', fontWeight: '800', color: 'rgba(100,116,139,0.6)', letterSpacing: '0.3em', textTransform: 'uppercase', padding: '0 8px', marginBottom: '12px' }}>Workspace</div>
                            {accountItems.map((item) => (
                                <SidebarLink key={item.path} item={{ ...item, path: `${item.path}/${role}` }} />
                            ))}
                        </div>

                        {/* Logout at bottom */}
                        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                             <button
                                onClick={() => {
                                    localStorage.clear();
                                    navigate('/login');
                                }}
                                style={{ width: '100%', padding: '12px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', color: '#f87171', fontSize: '11px', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: "'Outfit', system-ui", display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.15)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.08)')}
                            >
                                🚪 Logout
                            </button>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
                {/* Header */}
                <header style={{
                    height: '80px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 32px',
                    position: 'sticky', top: 0, zIndex: 50,
                    background: scrolled ? 'rgba(255,255,255,0.85)' : 'transparent',
                    backdropFilter: scrolled ? 'blur(20px)' : 'none',
                    borderBottom: scrolled ? '1px solid rgba(241,245,249,0.8)' : '1px solid transparent',
                    transition: 'all 0.3s ease',
                    boxShadow: scrolled ? '0 4px 24px -8px rgba(0,0,0,0.06)' : 'none',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        {!sidebarOpen && (
                            <button
                                onClick={() => setSidebarOpen(true)}
                                style={{ padding: '10px', background: 'white', border: '1px solid rgba(226,232,240,0.8)', borderRadius: '12px', cursor: 'pointer', fontSize: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', lineHeight: 1 }}
                            >
                                ☰
                            </button>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'white', border: '1px solid rgba(226,232,240,0.8)', borderRadius: '16px', padding: '12px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', minWidth: '300px' }}>
                            <span style={{ fontSize: '16px' }}>🔍</span>
                            <input type="text" placeholder="Search marketplace, vets, or orders..." style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', fontWeight: '500', color: '#475569', width: '100%', fontFamily: "'Outfit', system-ui" }} />
                        </div>
                        
                        {/* Location Indicator */}
                        <div 
                            onClick={detectLocation}
                            style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '8px', 
                                padding: '8px 16px', 
                                background: '#F8FAFF', 
                                border: '1px solid #E2E8F0', 
                                borderRadius: '12px', 
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = rc.color}
                            onMouseLeave={e => e.currentTarget.style.borderColor = '#E2E8F0'}
                        >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', opacity: isLocating ? 0.6 : 1 }} onClick={detectLocation}>
                                <span style={{ fontSize: '18px', animation: isLocating ? 'bounce 1s ease infinite' : 'none' }}>📍</span>
                                <span style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b' }}>{isLocating ? 'Detecting...' : currentLocation}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: syncStatus === 'synced' ? '#10b981' : syncStatus === 'syncing' ? '#FF8C00' : syncStatus === 'error' ? '#ef4444' : '#E2E8F0', transition: 'all 0.3s' }} />
                                <span style={{ fontSize: '10px', fontWeight: '800', color: syncStatus === 'synced' ? '#10b981' : syncStatus === 'syncing' ? '#FF8C00' : syncStatus === 'error' ? '#ef4444' : '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    {syncStatus === 'synced' ? `Synced ${lastSync}` : syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Sync Error' : 'Database Ready'}
                                </span>
                            </div>
                        </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <Link to="/notifications" style={{ position: 'relative', padding: '10px 12px', background: 'white', border: '1px solid rgba(226,232,240,0.8)', borderRadius: '12px', cursor: 'pointer', fontSize: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', lineHeight: 1, textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                            🔔
                            <span style={{ position: 'absolute', top: '8px', right: '8px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', border: '2px solid white' }} />
                        </Link>

                        {/* Top Right Profile */}
                        <div
                            onClick={() => navigate(`/profile/${role}`)}
                            style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '12px', 
                                padding: '6px 6px 6px 14px', 
                                background: 'white', 
                                borderRadius: '16px', 
                                border: '1px solid rgba(226,232,240,0.8)', 
                                cursor: 'pointer', 
                                transition: 'all 0.2s ease',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = rc.color; e.currentTarget.style.background = '#F8FAFF'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(226,232,240,0.8)'; e.currentTarget.style.background = 'white'; }}
                        >
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', lineHeight: 1.1 }}>
                                    {(() => {
                                        const userData = localStorage.getItem('user');
                                        return userData ? JSON.parse(userData).full_name?.split(' ')[0] || 'User' : 'Sign In';
                                    })()}
                                </div>
                                <div style={{ fontSize: '10px', fontWeight: '700', color: rc.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{role}</div>
                            </div>
                            <div style={{ position: 'relative' }}>
                                {(() => {
                                    const userData = localStorage.getItem('user');
                                    const u = userData ? JSON.parse(userData) : null;
                                    const profileImg = u?.profile_image
                                        ? (u.profile_image.startsWith('http') ? u.profile_image : `${ROOT_URL}${u.profile_image}`)
                                        : `https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`;

                                    return (
                                        <>
                                            <img src={profileImg} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '12px', objectFit: 'cover', border: `2px solid ${rc.color}20` }} />
                                            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '10px', height: '10px', background: '#10b981', borderRadius: '50%', border: '2px solid white' }} />
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                </header>

                <div style={{ flex: 1, padding: '32px', maxWidth: '1600px', width: '100%', margin: '0 auto', alignSelf: 'stretch' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                    >
                        {children}
                    </motion.div>
                </div>
            </main>
        </div>
    );
};
