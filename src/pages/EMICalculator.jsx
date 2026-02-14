import { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { formatCurrency, calculateEMI, generateAmortization } from '../data/data';

export default function EMICalculator() {
    const [principal, setPrincipal] = useState(1000000);
    const [rate, setRate] = useState(10);
    const [tenure, setTenure] = useState(60);

    const emi = useMemo(() => calculateEMI(principal, rate, tenure), [principal, rate, tenure]);
    const totalAmount = emi * tenure;
    const totalInterest = totalAmount - principal;
    const schedule = useMemo(() => generateAmortization(principal, rate, tenure), [principal, rate, tenure]);

    const pieData = [
        { name: 'Principal', value: principal, color: '#818cf8' },
        { name: 'Interest', value: Math.round(totalInterest), color: '#f472b6' },
    ];

    const chartData = schedule.filter((_, i) => i % Math.max(1, Math.floor(tenure / 20)) === 0 || i === schedule.length - 1)
        .map(row => ({
            month: `M${row.month}`,
            principal: row.principal,
            interest: row.interest,
            balance: row.balance,
        }));

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>EMI Calculator</h1>
                    <p>Calculate your monthly EMI and view the complete amortization schedule</p>
                </div>
            </div>

            <div className="grid-2">
                {/* Controls */}
                <div className="card-section fade-in">
                    <h3 style={{ marginBottom: 28 }}>Loan Parameters</h3>

                    <div className="slider-group">
                        <div className="slider-header">
                            <label>Loan Amount</label>
                            <span className="slider-value">{formatCurrency(principal)}</span>
                        </div>
                        <input type="range" min={50000} max={10000000} step={50000}
                            value={principal} onChange={e => setPrincipal(Number(e.target.value))} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                            <span>₹50K</span><span>₹1 Cr</span>
                        </div>
                    </div>

                    <div className="slider-group">
                        <div className="slider-header">
                            <label>Interest Rate (p.a.)</label>
                            <span className="slider-value">{rate}%</span>
                        </div>
                        <input type="range" min={1} max={30} step={0.25}
                            value={rate} onChange={e => setRate(Number(e.target.value))} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                            <span>1%</span><span>30%</span>
                        </div>
                    </div>

                    <div className="slider-group">
                        <div className="slider-header">
                            <label>Tenure (Months)</label>
                            <span className="slider-value">{tenure} months ({Math.floor(tenure / 12)} yrs {tenure % 12} mo)</span>
                        </div>
                        <input type="range" min={6} max={360} step={6}
                            value={tenure} onChange={e => setTenure(Number(e.target.value))} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                            <span>6 mo</span><span>30 yrs</span>
                        </div>
                    </div>
                </div>

                {/* Results */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div className="emi-result-card glass-card fade-in">
                        <div className="emi-label">Monthly EMI</div>
                        <div className="emi-amount">{formatCurrency(Math.round(emi))}</div>
                        <div className="emi-breakdown">
                            <div className="emi-breakdown-item">
                                <div className="emi-breakdown-value" style={{ color: 'var(--accent-primary)' }}>{formatCurrency(principal)}</div>
                                <div className="emi-breakdown-label">Principal</div>
                            </div>
                            <div className="emi-breakdown-item">
                                <div className="emi-breakdown-value" style={{ color: 'var(--accent-pink)' }}>{formatCurrency(Math.round(totalInterest))}</div>
                                <div className="emi-breakdown-label">Total Interest</div>
                            </div>
                            <div className="emi-breakdown-item">
                                <div className="emi-breakdown-value" style={{ color: 'var(--accent-secondary)' }}>{formatCurrency(Math.round(totalAmount))}</div>
                                <div className="emi-breakdown-label">Total Payment</div>
                            </div>
                        </div>
                    </div>

                    <div className="card-section fade-in">
                        <h3 style={{ marginBottom: 16 }}>Principal vs Interest</h3>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <ResponsiveContainer width="55%" height={180}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value">
                                        {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                    </Pie>
                                    <Tooltip formatter={v => formatCurrency(v)} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div>
                                {pieData.map(p => (
                                    <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color }} />
                                        <div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.name}</div>
                                            <div style={{ fontWeight: 600, color: p.color }}>{formatCurrency(p.value)}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                {((p.value / totalAmount) * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Balance Over Time Chart */}
            <div className="card-section fade-in">
                <h3 style={{ marginBottom: 16 }}>Outstanding Balance Over Time</h3>
                <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,180,0.1)" />
                        <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={11} />
                        <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                        <Tooltip formatter={v => formatCurrency(v)} />
                        <Area type="monotone" dataKey="balance" stroke="#818cf8" strokeWidth={2} fill="url(#colorBalance)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Amortization Schedule */}
            <div className="card-section fade-in">
                <div className="card-section-header">
                    <h3>Amortization Schedule</h3>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{schedule.length} months</span>
                </div>
                <div className="table-container" style={{ maxHeight: 400, overflowY: 'auto' }}>
                    <table>
                        <thead><tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
                        <tbody>
                            {schedule.map(row => (
                                <tr key={row.month}>
                                    <td>{row.month}</td>
                                    <td>{formatCurrency(row.emi)}</td>
                                    <td style={{ color: 'var(--accent-primary)' }}>{formatCurrency(row.principal)}</td>
                                    <td style={{ color: 'var(--accent-pink)' }}>{formatCurrency(row.interest)}</td>
                                    <td style={{ fontWeight: 500 }}>{formatCurrency(row.balance)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
