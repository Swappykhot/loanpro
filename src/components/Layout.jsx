import Sidebar from './Sidebar';
import Header from './Header';
import { useState } from 'react';

export default function Layout({ children, onLogout }) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="app-layout">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
            <div className="main-content" style={{
                marginLeft: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
            }}>
                <Header onLogout={onLogout} />
                {children}
            </div>
        </div>
    );
}
