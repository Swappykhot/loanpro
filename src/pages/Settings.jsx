import { useState } from 'react';
import { User, Bell, Shield, Palette, Globe, Save, Camera } from 'lucide-react';
import { getInitials } from '../data/data';

export default function Settings() {
    const [activeSection, setActiveSection] = useState('profile');
    const [saved, setSaved] = useState(false);

    const sections = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'security', icon: Shield, label: 'Security' },
        { id: 'appearance', icon: Palette, label: 'Appearance' },
        { id: 'general', icon: Globe, label: 'General' },
    ];

    const [notifs, setNotifs] = useState({
        emailLoan: true, emailPayment: true, emailMarketing: false,
        pushLoan: true, pushPayment: true, pushReminder: true,
    });

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Settings</h1>
                    <p>Manage your account preferences and application settings</p>
                </div>
                <button className="btn btn-primary" onClick={handleSave}>
                    <Save size={16} /> {saved ? 'Saved!' : 'Save Changes'}
                </button>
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

                            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
                                <div style={{ position: 'relative' }}>
                                    <div className="avatar avatar-xl" style={{
                                        background: 'var(--gradient-primary)', color: 'white',
                                        boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
                                    }}>A</div>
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
                                    <h4 style={{ fontWeight: 600, marginBottom: 2 }}>Admin User</h4>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>admin@loanpro.com</div>
                                </div>
                            </div>

                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>First Name</label>
                                    <input className="input-field" defaultValue="Admin" />
                                </div>
                                <div className="input-group">
                                    <label>Last Name</label>
                                    <input className="input-field" defaultValue="User" />
                                </div>
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Email</label>
                                    <input className="input-field" type="email" defaultValue="admin@loanpro.com" />
                                </div>
                                <div className="input-group">
                                    <label>Phone</label>
                                    <input className="input-field" defaultValue="+91 98765 43210" />
                                </div>
                            </div>
                            <div className="input-group" style={{ marginBottom: 16 }}>
                                <label>Designation</label>
                                <input className="input-field" defaultValue="Branch Manager" />
                            </div>
                            <div className="input-group">
                                <label>Bio</label>
                                <textarea className="input-field" rows={3} defaultValue="Experienced loan management professional with 10+ years in banking."
                                    style={{ resize: 'vertical' }} />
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
                                <div key={item.key} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '14px 0', borderBottom: '1px solid rgba(100,100,180,0.08)',
                                }}>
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
                                <div key={item.key} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '14px 0', borderBottom: '1px solid rgba(100,100,180,0.08)',
                                }}>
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
                            <h3 style={{ marginBottom: 24 }}>Security Settings</h3>
                            <div className="input-group" style={{ marginBottom: 16 }}>
                                <label>Current Password</label>
                                <input className="input-field" type="password" placeholder="Enter current password" />
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>New Password</label>
                                    <input className="input-field" type="password" placeholder="Enter new password" />
                                </div>
                                <div className="input-group">
                                    <label>Confirm Password</label>
                                    <input className="input-field" type="password" placeholder="Confirm new password" />
                                </div>
                            </div>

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
                                        <option>English</option>
                                        <option>Hindi</option>
                                        <option>Tamil</option>
                                        <option>Telugu</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Currency</label>
                                    <select className="input-field">
                                        <option>INR (₹)</option>
                                        <option>USD ($)</option>
                                        <option>EUR (€)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid-2" style={{ marginBottom: 16 }}>
                                <div className="input-group">
                                    <label>Date Format</label>
                                    <select className="input-field">
                                        <option>DD/MM/YYYY</option>
                                        <option>MM/DD/YYYY</option>
                                        <option>YYYY-MM-DD</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>Timezone</label>
                                    <select className="input-field">
                                        <option>Asia/Kolkata (IST)</option>
                                        <option>UTC</option>
                                        <option>America/New_York (EST)</option>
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
