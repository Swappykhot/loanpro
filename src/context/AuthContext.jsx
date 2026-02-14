import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const raw = localStorage.getItem('loanpro_session');
            return raw ? JSON.parse(raw) : null;
        } catch { return null; }
    });

    const login = (userData) => {
        localStorage.setItem('loanpro_session', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem('loanpro_session');
        setUser(null);
    };

    const updateProfile = (updates) => {
        const updated = { ...user, ...updates };
        localStorage.setItem('loanpro_session', JSON.stringify(updated));
        setUser(updated);

        // Also update in users list
        try {
            const users = JSON.parse(localStorage.getItem('loanpro_users') || '[]');
            const idx = users.findIndex(u => u.email === user.email);
            if (idx !== -1) {
                users[idx] = { ...users[idx], ...updates };
                localStorage.setItem('loanpro_users', JSON.stringify(users));
            }
        } catch { }
    };

    const isAdmin = user?.role === 'admin';
    const isLoggedIn = !!user;

    return (
        <AuthContext.Provider value={{ user, isAdmin, isLoggedIn, login, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
