import { useState } from 'react';
import { Landmark, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function getUsers() {
    try { return JSON.parse(localStorage.getItem('loanpro_users') || '[]'); }
    catch { return []; }
}

function saveUsers(users) {
    localStorage.setItem('loanpro_users', JSON.stringify(users));
}

export default function Login({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password.trim()) {
            setError('Email and password are required.');
            return;
        }

        const users = getUsers();

        if (isRegister) {
            // ── Registration ──
            if (!name.trim()) { setError('Full name is required.'); return; }
            if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
            if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
            if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
                setError('An account with this email already exists. Please sign in.');
                return;
            }

            const newUser = { name: name.trim(), email: email.trim().toLowerCase(), password };
            saveUsers([...users, newUser]);
            localStorage.setItem('loanpro_user', JSON.stringify({ name: newUser.name, email: newUser.email }));
            onLogin();
            navigate('/');
        } else {
            // ── Login ──
            const user = users.find(
                u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
            );

            if (!user) {
                setError('Invalid email or password. Please try again or create an account.');
                return;
            }

            localStorage.setItem('loanpro_user', JSON.stringify({ name: user.name, email: user.email }));
            onLogin();
            navigate('/');
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg-orbs">
                <div className="orb" /><div className="orb" /><div className="orb" />
            </div>

            <div className="login-card glass-card fade-in">
                <div className="login-logo"><Landmark size={28} color="white" /></div>
                <h1>Welcome to LoanPro</h1>
                <p className="login-subtitle">
                    {isRegister ? 'Create your account to get started' : 'Sign in to manage your loans'}
                </p>

                {error && (
                    <div style={{
                        background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
                        borderRadius: 'var(--radius-md)', padding: '10px 14px', marginBottom: 16,
                        color: '#f87171', fontSize: '0.85rem', textAlign: 'left',
                        display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                        <AlertCircle size={16} style={{ flexShrink: 0 }} /> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="input-group">
                            <label>Full Name</label>
                            <input type="text" className="input-field" placeholder="Enter your full name"
                                value={name} onChange={e => setName(e.target.value)} />
                        </div>
                    )}
                    <div className="input-group">
                        <label>Email Address</label>
                        <input type="email" className="input-field" placeholder="you@example.com"
                            value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input type="password" className="input-field" placeholder="Enter your password"
                            value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    {isRegister && (
                        <div className="input-group">
                            <label>Confirm Password</label>
                            <input type="password" className="input-field" placeholder="Re-enter your password"
                                value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                        </div>
                    )}

                    {!isRegister && (
                        <div className="login-options">
                            <label><input type="checkbox" style={{ accentColor: 'var(--accent-primary)' }} /> Remember me</label>
                            <a href="#">Forgot password?</a>
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary login-btn">
                        {isRegister ? 'Create Account' : 'Sign In'}
                        <ArrowRight size={18} />
                    </button>
                </form>

                <p className="login-footer">
                    {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                    <a onClick={() => { setIsRegister(!isRegister); setError(''); setPassword(''); setConfirmPassword(''); }}>
                        {isRegister ? 'Sign In' : 'Create Account'}
                    </a>
                </p>
            </div>
        </div>
    );
}
