import { useState } from 'react';
import { TrendingUp, Wallet, IndianRupee, Users } from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { getLoans, getPayments, getCustomers, formatCurrency } from '../data/data';

export default function Reports() {
    const loans = getLoans();
    const payments = getPayments();
    const customers = getCustomers();

    const totalDisbursed = loans.filter(l => l.status !== 'rejected' && l.status !== 'pending')
        .reduce((s, l) => s + l.amount, 0);
    const totalCollected = payments.reduce((s, p) => s + p.amount, 0);
    const activeLoans = loans.filter(l => l.status === 'active').length;

    // Build monthly data from real payments
    const monthMap = {};
    payments.forEach(p => {
        if (p.date) {
            const m = p.date.slice(0, 7);
            monthMap[m] = (monthMap[m] || 0) + p.amount;
        }
    });
    const monthlyData = Object.entries(monthMap).sort().map(([m, v]) => ({ month: m, collected: v }));

    // Loan performance by type from real data
    const loanPerf = {};
    loans.forEach(l => {
        if (!loanPerf[l.type]) loanPerf[l.type] = { name: l.type, disbursed: 0, count: 0 };
        if (l.status !== 'rejected' && l.status !== 'pending') loanPerf[l.type].disbursed += l.amount;
        loanPerf[l.type].count++;
    });
    const loanPerformance = Object.values(loanPerf);

    // Status distribution from real data
    const statusColors = { active: '#34d399', pending: '#fbbf24', completed: '#818cf8', rejected: '#f87171' };
    const statusMap = {};
    loans.forEach(l => { statusMap[l.status] = (statusMap[l.status] || 0) + 1; });
    const statusData = Object.entries(statusMap).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1), value, color: statusColors[name] || '#94a3b8',
    }));

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div style={{
                    background: 'var(--bg-card-solid)', border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--radius-md)', padding: '10px 14px', boxShadow: 'var(--shadow-lg)',
                }}>
                    <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
                    {payload.map((p, i) => (
                        <p key={i} style={{ color: p.color, fontSize: '0.85rem' }}>
                            {p.name}: {typeof p.value === 'number' ? formatCurrency(p.value) : p.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    const hasData = loans.length > 0 || payments.length > 0;

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Reports & Analytics</h1>
                    <p>Comprehensive insights into your loan portfolio performance</p>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                {[
                    { icon: IndianRupee, label: 'Total Disbursed', value: formatCurrency(totalDisbursed), bg: 'rgba(129,140,248,0.12)' },
                    { icon: TrendingUp, label: 'Total Collected', value: formatCurrency(totalCollected), bg: 'rgba(52,211,153,0.12)' },
                    { icon: Wallet, label: 'Active Loans', value: activeLoans, bg: 'rgba(251,191,36,0.12)' },
                    { icon: Users, label: 'Total Customers', value: customers.length, bg: 'rgba(244,114,182,0.12)' },
                ].map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="stat-card glass-card fade-in" style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}>
                            <div className="stat-icon" style={{ background: stat.bg }}>
                                <Icon size={20} style={{ color: 'var(--accent-primary)' }} />
                            </div>
                            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{stat.value}</div>
                            <div className="stat-label">{stat.label}</div>
                        </div>
                    );
                })}
            </div>

            {!hasData ? (
                <div className="card-section">
                    <div className="empty-state">
                        <TrendingUp size={48} />
                        <h3>No data available yet</h3>
                        <p>Add loans, customers, and payments to see analytics and reports here.</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* Charts Row 1 */}
                    <div className="grid-2">
                        <div className="card-section fade-in">
                            <div className="card-section-header"><h3>Collection Trend</h3></div>
                            {monthlyData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <LineChart data={monthlyData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,180,0.1)" />
                                        <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                                        <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={v => `₹${v / 1000}k`} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Line type="monotone" dataKey="collected" stroke="#818cf8" strokeWidth={3} dot={{ r: 4, fill: '#818cf8' }} name="Collected" />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="empty-state" style={{ padding: 40 }}><p>Record payments to see trends</p></div>
                            )}
                        </div>

                        <div className="card-section fade-in">
                            <div className="card-section-header"><h3>Loan Status Distribution</h3></div>
                            {statusData.length > 0 ? (
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <ResponsiveContainer width="55%" height={250}>
                                        <PieChart>
                                            <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                                                {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div>
                                        {statusData.map(item => (
                                            <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                                                <div style={{ width: 12, height: 12, borderRadius: '50%', background: item.color }} />
                                                <div>
                                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.name}</div>
                                                    <div style={{ fontWeight: 700 }}>{item.value} loans</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="empty-state" style={{ padding: 40 }}><p>Add loans to see distribution</p></div>
                            )}
                        </div>
                    </div>

                    {/* Charts Row 2 */}
                    {loanPerformance.length > 0 && (
                        <div className="card-section fade-in">
                            <div className="card-section-header"><h3>Loan Performance by Type</h3></div>
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={loanPerformance}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,180,0.1)" />
                                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                                    <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={v => `₹${v / 100000}L`} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="disbursed" fill="#818cf8" radius={[4, 4, 0, 0]} name="Disbursed" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
