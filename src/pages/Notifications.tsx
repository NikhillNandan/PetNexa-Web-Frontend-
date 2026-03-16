import React, { useState, useEffect } from 'react';
import { Shell } from '../components/Shell';
import { motion, AnimatePresence } from 'framer-motion';
import { ROOT_URL } from '../utils/constants';

const CATEGORIES = [
    { name: 'All', icon: '🔔' },
    { name: 'Order', icon: '🛍️' },
    { name: 'Booking', icon: '🩺' },
    { name: 'Alert', icon: '⚠️' },
    { name: 'Promo', icon: '✨' },
    { name: 'System', icon: '⚙️' },
];

const Notifications = ({ role = 'buyer' }: { role?: string }) => {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);

    const roleColors: any = {
        buyer: { color: '#FF8C00', bg: 'linear-gradient(135deg, #FF8C00, #ff5e00)' },
        seller: { color: '#ec4899', bg: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
        doctor: { color: '#10b981', bg: 'linear-gradient(135deg, #10b981, #14b8a6)' },
        spa: { color: '#f59e0b', bg: 'linear-gradient(135deg, #f59e0b, #f97316)' },
    };
    const rc = roleColors[role] || roleColors.buyer;

    const typeColors: any = {
        success: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', color: '#10b981', dot: '#10b981', emoji: '🎉' },
        info: { bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.2)', color: '#6366f1', dot: '#6366f1', emoji: 'ℹ️' },
        warning: { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', color: '#f59e0b', dot: '#f59e0b', emoji: '⚠️' },
        error: { bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', color: '#ef4444', dot: '#ef4444', emoji: '🚫' },
        Order: { bg: 'rgba(255,140,0,0.08)', border: 'rgba(255,140,0,0.2)', color: '#FF8C00', dot: '#FF8C00', emoji: '🛍️' },
        Booking: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', color: '#10b981', dot: '#10b981', emoji: '🩺' },
    };

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (!user.user_id) return;

            const res = await fetch(`${ROOT_URL}notification_management.php?action=get_notifications&user_id=${user.user_id}`);
            const data = await res.json();
            if (data.success) {
                setNotifications(data.notifications || []);
            }
        } catch (e) {
            console.error('Fetch notifications error:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAllRead = async () => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        try {
            const res = await fetch(`${ROOT_URL}notification_management.php?action=mark_all_read&user_id=${user.user_id}`);
            const data = await res.json();
            if (data.success) {
                setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
            }
        } catch (e) {
            console.error(e);
        }
    };

    const dismiss = async (id: number) => {
        try {
            const res = await fetch(`${ROOT_URL}notification_management.php?action=delete_notification`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notification_id: id })
            });
            const data = await res.json();
            if (data.success) {
                setNotifications(prev => prev.filter(n => n.notification_id !== id));
            }
        } catch (e) {
            console.error(e);
        }
    };

    const markSingleRead = async (id: number) => {
        try {
            await fetch(`${ROOT_URL}notification_management.php?action=mark_read&notification_id=${id}`);
            setNotifications(prev => prev.map(n => n.notification_id === id ? { ...n, is_read: 1 } : n));
        } catch (e) {
            console.error(e);
        }
    };

    const filtered = notifications.filter(n => {
        const catMatch = activeCategory === 'All' || n.type === activeCategory;
        const unreadMatch = filter === 'all' || n.is_read === 0;
        return catMatch && unreadMatch;
    });

    const unreadCountTotal = notifications.filter(n => n.is_read === 0).length;

    const getTimeAgo = (ts: string) => {
        const now = new Date();
        const past = new Date(ts);
        const diff = Math.floor((now.getTime() - past.getTime()) / 1000);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return past.toLocaleDateString();
    };

    return (
        <Shell role={role}>
            <div style={{ display: 'flex', height: 'calc(100vh - 120px)', background: 'white', borderRadius: '24px', overflow: 'hidden', border: '1px solid #F1F5F9', boxShadow: '0 8px 40px rgba(0,0,0,0.06)' }}>

                {/* Left Sidebar: Categories */}
                <div style={{ width: '280px', borderRight: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', flexShrink: 0, background: '#F8FAFC' }}>
                    <div style={{ padding: '24px 20px', borderBottom: '1px solid #F1F5F9', background: 'white' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h2 style={{ fontSize: '22px', fontWeight: '900', color: '#0F172A', letterSpacing: '-0.03em' }}>Alerts Hub</h2>
                            {unreadCountTotal > 0 && (
                                <div style={{ width: '24px', height: '24px', background: rc.color, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: '800' }}>
                                    {unreadCountTotal}
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => setFilter('all')} style={{ flex: 1, padding: '8px', borderRadius: '10px', fontSize: '11px', fontWeight: '800', cursor: 'pointer', border: 'none', background: filter === 'all' ? rc.color : 'white', color: filter === 'all' ? 'white' : '#64748B', boxShadow: filter === 'all' ? `0 4px 12px ${rc.color}40` : '0 2px 4px rgba(0,0,0,0.05)' }}>
                                ALL
                            </button>
                            <button onClick={() => setFilter('unread')} style={{ flex: 1, padding: '8px', borderRadius: '10px', fontSize: '11px', fontWeight: '800', cursor: 'pointer', border: 'none', background: filter === 'unread' ? rc.color : 'white', color: filter === 'unread' ? 'white' : '#64748B', boxShadow: filter === 'unread' ? `0 4px 12px ${rc.color}40` : '0 2px 4px rgba(0,0,0,0.05)' }}>
                                UNREAD
                            </button>
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
                        {CATEGORIES.map(cat => {
                            const count = notifications.filter(n => (cat.name === 'All' || n.type === cat.name) && n.is_read === 0).length;
                            return (
                                <div key={cat.name} onClick={() => setActiveCategory(cat.name)}
                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s ease', background: activeCategory === cat.name ? 'white' : 'transparent', boxShadow: activeCategory === cat.name ? '0 4px 12px rgba(0,0,0,0.04)' : 'none', marginBottom: '4px' }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontSize: '18px' }}>{cat.icon}</span>
                                        <span style={{ fontSize: '14px', fontWeight: activeCategory === cat.name ? '800' : '600', color: activeCategory === cat.name ? '#0F172A' : '#64748B' }}>{cat.name}</span>
                                    </div>
                                    {count > 0 && <span style={{ fontSize: '10px', fontWeight: '800', color: rc.color, background: `${rc.color}15`, padding: '2px 8px', borderRadius: '100px' }}>{count}</span>}
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ padding: '20px', borderTop: '1px solid #F1F5F9', background: 'white' }}>
                        <button onClick={markAllRead} style={{ width: '100%', padding: '12px', borderRadius: '12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '11px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            ✓ Mark All Read
                        </button>
                    </div>
                </div>

                {/* Right Area: Feed */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#FAFBFF' }}>
                    <div style={{ padding: '24px 32px', background: 'white', borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#0F172A' }}>{activeCategory} Notifications</h3>
                            <p style={{ fontSize: '12px', color: '#94A3B8', fontWeight: '600' }}>Showing {filtered.length} messages</p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button onClick={fetchNotifications} style={{ width: '40px', height: '40px', borderRadius: '10px', border: '1px solid #F1F5F9', background: 'white', cursor: 'pointer' }}>🔄</button>
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
                        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '100px' }}>Loading...</div>
                            ) : (
                                <AnimatePresence>
                                    {filtered.map((notif, i) => {
                                        const tc = typeColors[notif.type] || typeColors.info;
                                        return (
                                            <motion.div key={notif.notification_id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                                                onClick={() => markSingleRead(notif.notification_id)}
                                                style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '20px 24px', background: 'white', borderRadius: '20px', border: `1px solid ${notif.is_read === 0 ? tc.border : '#F1F5F9'}`, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: notif.is_read === 0 ? '0 4px 20px rgba(0,0,0,0.05)' : 'none', position: 'relative' }}
                                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.08)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = notif.is_read === 0 ? '0 4px 20px rgba(0,0,0,0.05)' : 'none'; }}
                                            >
                                                {notif.is_read === 0 && <div style={{ position: 'absolute', top: '24px', right: '24px', width: '8px', height: '8px', background: tc.dot, borderRadius: '50%' }} />}

                                                <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: tc.bg, border: `1px solid ${tc.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                                                    {tc.emoji}
                                                </div>

                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '6px' }}>
                                                        <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>{notif.title}</h4>
                                                        <span style={{ fontSize: '10px', fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase' }}>{getTimeAgo(notif.created_at)}</span>
                                                    </div>
                                                    <p style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.6 }}>{notif.message}</p>
                                                    <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                                                        <button onClick={(e) => { e.stopPropagation(); dismiss(notif.notification_id); }} style={{ padding: '8px 16px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: '100px', color: '#ef4444', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', cursor: 'pointer' }}>
                                                            Dismiss
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            )}

                            {!loading && filtered.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '100px 40px' }}>
                                    <div style={{ fontSize: '80px', marginBottom: '24px' }}>🌈</div>
                                    <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#0F172A' }}>Nothing Here!</h3>
                                    <p style={{ color: '#64748B' }}>No notifications found in this category.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Shell>
    );
};

export default Notifications;
