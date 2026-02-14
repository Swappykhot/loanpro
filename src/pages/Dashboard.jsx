import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Wallet, TrendingUp, Clock, IndianRupee, ArrowUpRight,
    Plus, Users, FileText, AlertTriangle, Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
    getLoans, getCustomers, getPayments, getOverdueLoans, getLoanOverdueInfo,
    formatCurrency, formatDate
} from '../data/data';

export default function Dashboard() {
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    const loans = getLoans();
    const customers = getCustomers();
    const payments = getPayments();
    const overdueLoans = getOverdueLoans();

    const activeLoans = loans.filter(l => l.status === 'active').length;
    const pendingLoans = loans.filter(l => l.status === 'pending').length;
    const totalDisbursed = loans.filter(l => l.status !== 'rejected' && l.status !== 'pending')
        .reduce((s, l) => s + l.amount, 0);

    const stats = [
        { label: 'Total Disbursed', value: formatCurrency(totalDisbursed), icon: IndianRupee, bg: 'rgba(129,140,248,0.12)' },
        { label: 'Active Loans', value: activeLoans, icon: Wallet, bg: 'rgba(52,211,153,0.12)' },
        { label: 'Overdue EMIs', value: overdueLoans.length, icon: AlertTriangle, bg: overdueLoans.length > 0 ? 'rgba(248,113,113,0.15)' : 'rgba(251,191,36,0.12)' },
        { label: 'Total Customers', value: customers.length, icon: Users, bg: 'rgba(244,114,182,0.12)' },
    ];

    // Loan distribution
    const typeCounts = {};
    loans.forEach(l => { typeCounts[l.type] = (typeCounts[l.type] || 0) + 1; });
    const typeColors = { Home: '#818cf8', Personal: '#34d399', Business: '#f472b6', Vehicle: '#fbbf24', Education: '#22d3ee', Gold: '#f59e0b', Agriculture: '#a78bfa' };
    const loanDistribution = Object.entries(typeCounts).map(([name, value]) => ({
        name, value, color: typeColors[name] || '#94a3b8',
    }));

    // Monthly payment chart
    const monthMap = {};
    payments.forEach(p => {
        const m = p.date ? p.date.slice(0, 7) : 'Unknown';
        monthMap[m] = (monthMap[m] || 0) + p.amount;
    });
    const monthlyData = Object.entries(monthMap).sort().slice(-12).map(([m, v]) => ({ month: m, collected: v }));

    const recentLoans = [...loans].reverse().slice(0, 6);

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's your loan portfolio overview.</p>
                </div>
                {isAdmin && (
                    <button className="btn btn-primary" onClick={() => navigate('/apply')}>
                        <Plus size={18} /> New Loan
                    </button>
                )}
            </div>

            {/* Stats */}
            <div className="stats-grid">
                {stats.map((stat, i) => {
                    const Icon = stat.icon;
                    const isDanger = stat.label === 'Overdue EMIs' && overdueLoans.length > 0;
                    return (
                        <div key={i} className="stat-card glass-card" style={{
                            animation: `fadeIn 0.5s ease ${i * 0.1}s forwards`, opacity: 0,
                            border: isDanger ? '1px solid rgba(248,113,113,0.4)' : undefined,
                        }}>
                            <div className="stat-icon" style={{ background: stat.bg }}>
                                <Icon size={22} style={{ color: isDanger ? '#f87171' : 'var(--accent-primary)' }} />
                            </div>
                            <div className="stat-value" style={{ color: isDanger ? '#f87171' : undefined }}>
                                {stat.value}
                            </div>
                            <div className="stat-label">{stat.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* ⚠️ Overdue Alert Section */}
            {overdueLoans.length > 0 && (
                <div className="card-section fade-in" style={{
                    background: 'rgba(248,113,113,0.06)',
                    border: '1px solid rgba(248,113,113,0.25)',
                    marginBottom: 24,
                }}>
                    <div className="card-section-header">
                        <h3 style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <AlertTriangle size={20} /> Overdue EMIs — Action Required
                        </h3>
                        <span style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', background: 'rgba(248,113,113,0.15)', color: '#f87171', fontWeight: 700, fontSize: '0.85rem' }}>
                            {overdueLoans.length} {overdueLoans.length === 1 ? 'loan' : 'loans'}
                        </span>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr><th>Loan ID</th><th>Customer</th><th>EMI Amount</th><th>Due Date</th><th>Days Overdue</th><th>Penalty</th><th>Total Due</th><th>Action</th></tr>
                            </thead>
                            <tbody>
                                {overdueLoans.map(loan => {
                                    const info = getLoanOverdueInfo(loan);
                                    return (
                                        <tr key={loan.id} className="clickable-row" onClick={() => navigate(`/loans/${loan.id}`)}>
                                            <td style={{ fontWeight: 600, color: '#f87171' }}>{loan.id}</td>
                                            <td style={{ color: 'var(--text-primary)' }}>{loan.customerName}</td>
                                            <td>{formatCurrency(loan.emi)}</td>
                                            <td>{formatDate(loan.nextPayment)}</td>
                                            <td>
                                                <span style={{
                                                    padding: '3px 10px', borderRadius: 'var(--radius-full)', fontWeight: 600, fontSize: '0.8rem',
                                                    background: info.severity === 'critical' ? 'rgba(248,113,113,0.2)' : info.severity === 'high' ? 'rgba(251,146,60,0.2)' : 'rgba(251,191,36,0.2)',
                                                    color: info.severity === 'critical' ? '#f87171' : info.severity === 'high' ? '#fb923c' : '#fbbf24',
                                                }}>
                                                    {info.days} days
                                                </span>
                                            </td>
                                            <td style={{ color: '#f87171', fontWeight: 600 }}>{formatCurrency(info.penalty)}</td>
                                            <td style={{ fontWeight: 700, color: '#f87171' }}>{formatCurrency(info.totalDue)}</td>
                                            <td>
                                                {isAdmin && (
                                                    <button className="btn btn-sm" style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)' }}
                                                        onClick={(e) => { e.stopPropagation(); navigate('/payments'); }}>
                                                        Collect
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className="grid-2" style={{ marginBottom: 24 }}>
                {/* Revenue Chart */}
                <div className="card-section fade-in">
                    <div className="card-section-header"><h3>Collection Trend</h3></div>
                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={monthlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,180,0.1)" />
                                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={v => `₹${v / 1000}k`} />
                                <Tooltip formatter={v => formatCurrency(v)} />
                                <Line type="monotone" dataKey="collected" stroke="#818cf8" strokeWidth={3} dot={{ r: 4, fill: '#818cf8' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty-state" style={{ padding: 40 }}>
                            <TrendingUp size={40} /><h3>No payment data yet</h3><p>Record payments to see collection trends</p>
                        </div>
                    )}
                </div>

                {/* Loan Distribution */}
                <div className="card-section fade-in">
                    <div className="card-section-header"><h3>Loan Distribution</h3></div>
                    {loanDistribution.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                            <ResponsiveContainer width="50%" height={250}>
                                <PieChart>
                                    <Pie data={loanDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                                        {loanDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ flex: 1 }}>
                                {loanDistribution.map(item => (
                                    <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                                        <div style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.name}</div>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state" style={{ padding: 40 }}>
                            <FileText size={40} /><h3>No loans yet</h3><p>Apply for a loan to see distribution</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Loans */}
            <div className="card-section fade-in">
                <div className="card-section-header">
                    <h3>Recent Loan Applications</h3>
                    <button className="btn btn-sm btn-secondary" onClick={() => navigate('/loans')}>View All <ArrowUpRight size={14} /></button>
                </div>
                {recentLoans.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead><tr><th>Loan ID</th><th>Customer</th><th>Type</th><th>Amount</th><th>EMI</th><th>Status</th><th>Action</th></tr></thead>
                            <tbody>
                                {recentLoans.map(loan => (
                                    <tr key={loan.id} className="clickable-row" onClick={() => navigate(`/loans/${loan.id}`)}>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{loan.id}</td>
                                        <td style={{ color: 'var(--text-primary)' }}>{loan.customerName}</td>
                                        <td>{loan.type}</td>
                                        <td style={{ fontWeight: 500 }}>{formatCurrency(loan.amount)}</td>
                                        <td>{formatCurrency(loan.emi)}</td>
                                        <td><span className={`badge badge-${loan.status}`}>{loan.status}</span></td>
                                        <td><button className="btn-icon" onClick={(e) => { e.stopPropagation(); navigate(`/loans/${loan.id}`); }}><Eye size={16} /></button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <Wallet size={40} /><h3>No loans yet</h3><p>Click "New Loan" to create your first loan application</p>
                    </div>
                )}
            </div>
        </div>
    );
}
