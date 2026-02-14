import { Bell, Search, User, ChevronDown, Settings, HelpCircle, LogOut, Shield } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../data/data';

export default function Header({ onLogout }) {
    const [showNotif, setShowNotif] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();

    const notifications = [
        { id: 1, text: 'Welcome to LoanPro! Add customers and loans to get started.', time: 'Just now', unread: true },
    ];

    const profileActions = [
        { label: 'My Profile', icon: User, action: () => navigate('/settings') },
        { label: 'Settings', icon: Settings, action: () => navigate('/settings') },
        { label: 'Help Center', icon: HelpCircle, action: () => window.open('https://support.example.com', '_blank') },
        { label: 'Logout', icon: LogOut, danger: true, action: () => { setShowProfile(false); onLogout(); } },
    ];

    return (
        <header style={{
            position: 'fixed', top: 0, right: 0,
            left: 'var(--sidebar-width)',
            height: 'var(--header-height)',
            background: 'rgba(22,22,39,0.85)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 28px',
            zIndex: 90,
            transition: 'left var(--transition-normal)',
        }}>
            {/* Search */}
            <div className="search-container" style={{ flex: 1, maxWidth: 400 }}>
                <Search size={16} />
                <input type="text" className="input-field" placeholder="Search loans, customers, payments..." />
            </div>

            {/* Right Side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {/* Role Badge */}
                <span style={{
                    padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600,
                    background: isAdmin ? 'rgba(129,140,248,0.12)' : 'rgba(52,211,153,0.12)',
                    color: isAdmin ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                    border: `1px solid ${isAdmin ? 'rgba(129,140,248,0.25)' : 'rgba(52,211,153,0.25)'}`,
                    display: 'flex', alignItems: 'center', gap: 4,
                }}>
                    {isAdmin ? <Shield size={12} /> : <User size={12} />}
                    {isAdmin ? 'Admin' : 'User'}
                </span>

                {/* Notifications */}
                <div style={{ position: 'relative' }}>
                    <button className="btn-icon" onClick={() => { setShowNotif(!showNotif); setShowProfile(false); }}
                        style={{ position: 'relative' }}>
                        <Bell size={18} />
                        <span className="notification-dot" />
                    </button>
                    {showNotif && (
                        <div style={{
                            position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                            width: 340,
                            background: 'var(--bg-card-solid)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-lg)',
                            boxShadow: 'var(--shadow-lg)',
                            overflow: 'hidden',
                            animation: 'scaleIn 0.2s ease',
                            zIndex: 100,
                        }}>
                            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
                                Notifications
                            </div>
                            {notifications.map(n => (
                                <div key={n.id} style={{
                                    padding: '12px 20px',
                                    borderBottom: '1px solid rgba(100,100,180,0.08)',
                                    cursor: 'pointer',
                                    background: n.unread ? 'rgba(129,140,248,0.05)' : 'transparent',
                                    transition: 'background var(--transition-fast)',
                                }}>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        {n.unread && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block', marginRight: 8 }} />}
                                        {n.text}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{n.time}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div style={{ position: 'relative' }}>
                    <button onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            background: 'var(--bg-hover)', border: '1px solid var(--border-color)',
                            borderRadius: 'var(--radius-full)', padding: '6px 14px 6px 6px',
                            cursor: 'pointer', transition: 'all var(--transition-fast)',
                            color: 'var(--text-primary)',
                        }}>
                        <div className="avatar avatar-sm" style={{
                            background: isAdmin ? 'var(--gradient-primary)' : 'linear-gradient(135deg, #34d399, #059669)',
                            color: 'white',
                        }}>
                            {getInitials(user?.name)}
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{user?.name || 'User'}</span>
                        <ChevronDown size={14} color="var(--text-muted)" />
                    </button>
                    {showProfile && (
                        <div style={{
                            position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 220,
                            background: 'var(--bg-card-solid)', border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
                            overflow: 'hidden', animation: 'scaleIn 0.2s ease', zIndex: 100,
                        }}>
                            {/* User info header */}
                            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user?.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                                <span style={{
                                    display: 'inline-block', marginTop: 6, padding: '2px 8px', borderRadius: 'var(--radius-full)',
                                    fontSize: '0.7rem', fontWeight: 600,
                                    background: isAdmin ? 'rgba(129,140,248,0.12)' : 'rgba(52,211,153,0.12)',
                                    color: isAdmin ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                                }}>
                                    {isAdmin ? '🛡 Admin' : '👤 User'}
                                </span>
                            </div>
                            {profileActions.map(item => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.label}
                                        onClick={() => { setShowProfile(false); item.action(); }}
                                        style={{
                                            padding: '10px 16px', fontSize: '0.85rem',
                                            color: item.danger ? 'var(--accent-danger)' : 'var(--text-secondary)',
                                            cursor: 'pointer', transition: 'background var(--transition-fast)',
                                            display: 'flex', alignItems: 'center', gap: 10,
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <Icon size={16} /> {item.label}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
