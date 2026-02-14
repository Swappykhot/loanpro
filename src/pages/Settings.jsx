import { useState } from 'react';
import { User, Bell, Shield, Palette, Globe, Save, Camera, Check, AlertCircle } from 'lucide-react';
import { getInitials } from '../data/data';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
    const { user, isAdmin, updateProfile } = useAuth();
    const [activeSection, setActiveSection] = useState('profile');
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    // Profile fields
    const [name, setName] = useState(user?.name || '');
    const [email] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [address, setAddress] = useState(user?.address || '');
    const [designation, setDesignation] = useState(user?.designation || '');
    const [bio, setBio] = useState(user?.bio || '');

    // Security fields
    const [currentPw, setCurrentPw] = useState('');
    const [newPw, setNewPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [pwMsg, setPwMsg] = useState('');
    const [pwError, setPwError] = useState('');

    const [notifs, setNotifs] = useState({
        emailLoan: true, emailPayment: true, emailMarketing: false,
        pushLoan: true, pushPayment: true, pushReminder: true,
    });

    const sections = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'security', icon: Shield, label: 'Security' },
        { id: 'appearance', icon: Palette, label: 'Appearance' },
        { id: 'general', icon: Globe, label: 'General' },
    ];

    const handleSaveProfile = () => {
        setError('');
        if (!name.trim()) { setError('Name is required.'); return; }
        updateProfile({ name: name.trim(), phone, address, designation, bio });
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    const handleChangePassword = () => {
        setPwMsg(''); setPwError('');
        if (!currentPw) { setPwError('Enter your current password.'); return; }
        if (newPw.length < 6) { setPwError('New password must be at least 6 characters.'); return; }
        if (newPw !== confirmPw) { setPwError('New passwords do not match.'); return; }

        try {
            const users = JSON.parse(localStorage.getItem('loanpro_users') || '[]');
            const idx = users.findIndex(u => u.email === user.email);
            if (idx === -1) { setPwError('User not found.'); return; }
            if (users[idx].password !== currentPw) { setPwError('Current password is incorrect.'); return; }

            users[idx].password = newPw;
            localStorage.setItem('loanpro_users', JSON.stringify(users));
            setCurrentPw(''); setNewPw(''); setConfirmPw('');
            setPwMsg('Password changed successfully!');
        } catch { setPwError('Failed to change password.'); }
    };

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Settings</h1>
                    <p>Manage your account preferences and application settings</p>
                </div>
                {activeSection === 'profile' && (
                    <button className="btn btn-primary" onClick={handleSaveProfile}>
                        {saved ? <Check size={16} /> : <Save size={16} />}
                        {saved ? 'Saved!' : 'Save Changes'}
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', gap: 24 }}>
                {/* Sidebar Nav */}
                <div className="card-section fade-in" style={{ width: 220, flexShrink: 0, padding: 12 }}>
                    {sections.map(s => {
                        const Icon = s.icon;
                        return (
                            <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
                                display: 'flex', alignItems: 'center', gap: 10,
                                padding: '10px 14px', width: '100%',
                                background: activeSection === s.id ? 'rgba(129,140,248,0.1)' : 'transparent',
                                color: activeSection === s.id ? 'var(--accent-primary)' : 'var(--text-muted)',
                                border: 'none', borderRadius: 'var(--radius-md)',
                                cursor: 'pointer', fontSize: '0.85rem', fontWeight: activeSection === s.id ? 600 : 400,
                                transition: 'all var(--transition-fast)', fontFamily: 'inherit',
                                marginBottom: 4, textAlign: 'left',
                            }}>
                                <Icon size={18} /> {s.label}
                            </button>
                        );
                    })}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                    {activeSection === 'profile' && (
                        <div className="card-section fade-in">
                            <h3 style={{ marginBottom: 24 }}>Profile Settings</h3>

                            {error && (
                                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 16, color: '#f87171', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <AlertCircle size={16} /> {error}
                                </div>
                            )}

                            {/* Avatar + Name */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
                                <div style={{ position: 'relative' }}>
                                    <div className="avatar avatar-xl" style={{
                                        background: isAdmin ? 'var(--gradient-primary)' : 'linear-gradient(135deg, #34d399, #059669)',
                                        color: 'white',
                                        boxShadow: isAdmin ? '0 8px 25px rgba(99,102,241,0.4)' : '0 8px 25px rgba(52,211,153,0.4)',
                                    }}>{getInitials(name)}</div>
                                    <button style={{
                                        position: 'absolute', bottom: -2, right: -2,
                                        width: 28, height: 28, borderRadius: '50%',
                                        background: 'var(--accent-secondary)', border: '2px solid var(--bg-card-solid)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        cursor: 'pointer', color: 'white',
                                    }}>
                                        <Camera size={14} />
                                    </button>
                                </div>
                                <div>
                                    <h4 style={{ fontWeight: 600, marginBottom: 2 }}>{name || 'User'}</h4>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{email}</div>
                                    <span style={{
                                        display: 'inline-block', marginTop: 4, padding: '2px 10px', borderRadius: 'var(--radius-full)',
                                        fontSize: '0.7rem', fontWeight: 600,
                                        background: isAdmin ? 'rgba(129,140,248,0.12)' : 'rgba(52,211,153,0.12)',
                                        color: isAdmin ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                                    }}>
                                        {isAdmin ? '🛡 Admin' : '👤 User (View Only)'}
                                    </span>
                                </div>
                            </div>

                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Full Name</label>
                                    <input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
                                </div>
                                <div className="input-group">
                                    <label>Email <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>(readonly)</span></label>
                                    <input className="input-field" value={email} disabled style={{ opacity: 0.6 }} />
                                </div>
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Phone</label>
                                    <input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" />
                                </div>
                                <div className="input-group">
                                    <label>Designation</label>
                                    <input className="input-field" value={designation} onChange={e => setDesignation(e.target.value)} placeholder="e.g. Branch Manager" />
                                </div>
                            </div>
                            <div className="input-group" style={{ marginBottom: 16 }}>
                                <label>Address</label>
                                <input className="input-field" value={address} onChange={e => setAddress(e.target.value)} placeholder="Your address" />
                            </div>
                            <div className="input-group">
                                <label>Bio</label>
                                <textarea className="input-field" rows={3} value={bio} onChange={e => setBio(e.target.value)}
                                    placeholder="A short bio about yourself..." style={{ resize: 'vertical' }} />
                            </div>
                        </div>
                    )}

                    {activeSection === 'notifications' && (
                        <div className="card-section fade-in">
                            <h3 style={{ marginBottom: 24 }}>Notification Preferences</h3>
                            <h4 style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: 16 }}>Email Notifications</h4>
                            {[
                                { key: 'emailLoan', label: 'New loan applications', desc: 'Receive emails for new loan applications' },
                                { key: 'emailPayment', label: 'Payment reminders', desc: 'Get notified about upcoming and overdue payments' },
                                { key: 'emailMarketing', label: 'Product updates', desc: 'News about new features and improvements' },
                            ].map(item => (
                                <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(100,100,180,0.08)' }}>
                                    <div>
                                        <div style={{ fontWeight: 500, marginBottom: 2 }}>{item.label}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                                    </div>
                                    <div className={`toggle ${notifs[item.key] ? 'active' : ''}`}
                                        onClick={() => setNotifs(prev => ({ ...prev, [item.key]: !prev[item.key] }))} />
                                </div>
                            ))}

                            <h4 style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: 28, marginBottom: 16 }}>Push Notifications</h4>
                            {[
                                { key: 'pushLoan', label: 'Loan status updates', desc: 'Instant notifications on loan approvals and status changes' },
                                { key: 'pushPayment', label: 'Payment received', desc: 'Get notified when a payment is recorded' },
                                { key: 'pushReminder', label: 'Due date reminders', desc: 'Reminders for upcoming EMI due dates' },
                            ].map(item => (
                                <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid rgba(100,100,180,0.08)' }}>
                                    <div>
                                        <div style={{ fontWeight: 500, marginBottom: 2 }}>{item.label}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                                    </div>
                                    <div className={`toggle ${notifs[item.key] ? 'active' : ''}`}
                                        onClick={() => setNotifs(prev => ({ ...prev, [item.key]: !prev[item.key] }))} />
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'security' && (
                        <div className="card-section fade-in">
                            <h3 style={{ marginBottom: 24 }}>Change Password</h3>

                            {pwMsg && (
                                <div style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 16, color: '#34d399', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <Check size={16} /> {pwMsg}
                                </div>
                            )}
                            {pwError && (
                                <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 16, color: '#f87171', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <AlertCircle size={16} /> {pwError}
                                </div>
                            )}

                            <div className="input-group" style={{ marginBottom: 16 }}>
                                <label>Current Password</label>
                                <input className="input-field" type="password" placeholder="Enter current password"
                                    value={currentPw} onChange={e => setCurrentPw(e.target.value)} />
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>New Password</label>
                                    <input className="input-field" type="password" placeholder="Enter new password"
                                        value={newPw} onChange={e => setNewPw(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>Confirm Password</label>
                                    <input className="input-field" type="password" placeholder="Confirm new password"
                                        value={confirmPw} onChange={e => setConfirmPw(e.target.value)} />
                                </div>
                            </div>
                            <button className="btn btn-primary" onClick={handleChangePassword}>
                                <Shield size={16} /> Change Password
                            </button>

                            <div style={{
                                padding: 16, background: 'var(--bg-input)', borderRadius: 'var(--radius-md)',
                                marginTop: 24,
                            }}>
                                <h4 style={{ fontSize: '0.95rem', marginBottom: 12 }}>Two-Factor Authentication</h4>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        Add an extra layer of security to your account
                                    </div>
                                    <button className="btn btn-sm btn-secondary">Enable 2FA</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'appearance' && (
                        <div className="card-section fade-in">
                            <h3 style={{ marginBottom: 24 }}>Appearance</h3>
                            <div style={{ marginBottom: 24 }}>
                                <label style={{ fontWeight: 500, marginBottom: 12, display: 'block', color: 'var(--text-secondary)' }}>Theme</label>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    {[
                                        { name: 'Dark', color: '#0f0f1a', active: true },
                                        { name: 'Light', color: '#f8fafc', active: false },
                                        { name: 'System', color: 'linear-gradient(135deg, #0f0f1a 50%, #f8fafc 50%)', active: false },
                                    ].map(theme => (
                                        <div key={theme.name} style={{
                                            padding: '16px 24px', borderRadius: 'var(--radius-md)',
                                            border: `2px solid ${theme.active ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                                            cursor: 'pointer', textAlign: 'center', minWidth: 100,
                                            background: 'var(--bg-input)',
                                        }}>
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                                                background: theme.color, margin: '0 auto 8px',
                                                border: '1px solid var(--border-color)',
                                            }} />
                                            <div style={{ fontSize: '0.85rem', fontWeight: theme.active ? 600 : 400 }}>{theme.name}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label style={{ fontWeight: 500, marginBottom: 12, display: 'block', color: 'var(--text-secondary)' }}>Accent Color</label>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    {['#818cf8', '#34d399', '#f472b6', '#fbbf24', '#22d3ee', '#f87171'].map(color => (
                                        <div key={color} style={{
                                            width: 36, height: 36, borderRadius: '50%', background: color,
                                            cursor: 'pointer',
                                            border: color === '#818cf8' ? '3px solid white' : '3px solid transparent',
                                            boxShadow: color === '#818cf8' ? `0 0 12px ${color}` : 'none',
                                        }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeSection === 'general' && (
                        <div className="card-section fade-in">
                            <h3 style={{ marginBottom: 24 }}>General Settings</h3>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Language</label>
                                    <select className="input-field">
                                        <option>English</option><option>Hindi</option><option>Tamil</option><option>Telugu</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Currency</label>
                                    <select className="input-field">
                                        <option>INR (₹)</option><option>USD ($)</option><option>EUR (€)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Date Format</label>
                                    <select className="input-field">
                                        <option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Timezone</label>
                                    <select className="input-field">
                                        <option>Asia/Kolkata (IST)</option><option>UTC</option><option>America/New_York (EST)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
