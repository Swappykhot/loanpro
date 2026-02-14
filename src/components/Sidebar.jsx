import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Wallet, Calculator, CreditCard, Users,
    BarChart3, Settings, ChevronLeft, ChevronRight, Landmark,
    FilePlus, Shield
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const allNavItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'user'] },
    { path: '/loans', icon: Wallet, label: 'Loans', roles: ['admin', 'user'] },
    { path: '/apply', icon: FilePlus, label: 'Apply Loan', roles: ['admin'] },
    { path: '/emi-calculator', icon: Calculator, label: 'EMI Calculator', roles: ['admin', 'user'] },
    { path: '/payments', icon: CreditCard, label: 'Payments', roles: ['admin'] },
    { path: '/customers', icon: Users, label: 'Customers', roles: ['admin', 'user'] },
    { path: '/reports', icon: BarChart3, label: 'Reports', roles: ['admin', 'user'] },
    { path: '/settings', icon: Settings, label: 'Settings', roles: ['admin', 'user'] },
];

export default function Sidebar({ collapsed, setCollapsed }) {
    const location = useLocation();
    const { user, isAdmin } = useAuth();
    const role = user?.role || 'user';
    const navItems = allNavItems.filter(item => item.roles.includes(role));

    return (
        <aside className="sidebar" style={{
            width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
            position: 'fixed', top: 0, left: 0, bottom: 0,
            background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border-color)',
            display: 'flex', flexDirection: 'column',
            transition: 'width var(--transition-normal)',
            zIndex: 100, overflow: 'hidden',
        }}>
            {/* Logo */}
            <div style={{
                padding: collapsed ? '20px 0' : '20px 24px',
                display: 'flex', alignItems: 'center', gap: 12,
                justifyContent: collapsed ? 'center' : 'flex-start',
                borderBottom: '1px solid var(--border-color)',
                minHeight: 'var(--header-height)',
            }}>
                <div style={{
                    width: 38, height: 38,
                    background: 'var(--gradient-primary)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(99,102,241,0.4)',
                    flexShrink: 0,
                }}>
                    <Landmark size={20} color="white" />
                </div>
                {!collapsed && (
                    <div style={{ animation: 'fadeIn 0.3s ease' }}>
                        <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>LoanPro</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Management Suite</div>
                    </div>
                )}
            </div>

            {/* Nav */}
            <nav style={{ flex: 1, padding: '16px 8px', overflowY: 'auto' }}>
                {navItems.map(item => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path ||
                        (item.path !== '/' && location.pathname.startsWith(item.path));
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: collapsed ? '12px 0' : '12px 16px',
                                justifyContent: collapsed ? 'center' : 'flex-start',
                                borderRadius: 'var(--radius-md)',
                                color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                                background: isActive ? 'rgba(129,140,248,0.1)' : 'transparent',
                                textDecoration: 'none',
                                fontWeight: isActive ? 600 : 400,
                                fontSize: '0.9rem',
                                marginBottom: 4,
                                transition: 'all var(--transition-fast)',
                                position: 'relative',
                            }}
                            title={collapsed ? item.label : ''}
                        >
                            {isActive && (
                                <div style={{
                                    position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                                    width: 3, height: 20, borderRadius: 2,
                                    background: 'var(--gradient-primary)',
                                }} />
                            )}
                            <Icon size={20} style={{ flexShrink: 0 }} />
                            {!collapsed && <span>{item.label}</span>}
                            {!collapsed && item.roles.length === 1 && item.roles[0] === 'admin' && (
                                <Shield size={12} style={{ marginLeft: 'auto', color: 'var(--accent-primary)', opacity: 0.5 }} />
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <div style={{ padding: '16px 8px', borderTop: '1px solid var(--border-color)' }}>
                <button onClick={() => setCollapsed(!collapsed)} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: collapsed ? '10px 0' : '10px 16px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    width: '100%',
                    background: 'var(--bg-hover)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    transition: 'all var(--transition-fast)',
                }}>
                    {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Collapse</span></>}
                </button>
            </div>
        </aside>
    );
}
