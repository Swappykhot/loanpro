import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, FileText, TrendingUp, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getLoan, getPayments, formatCurrency, formatDate, generateAmortization, isOverdue, getLoanOverdueInfo } from '../data/data';

export default function LoanDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const loan = getLoan(id);

    if (!loan) {
        return (
            <div className="page-wrapper">
                <div className="empty-state">
                    <h3>Loan not found</h3>
                    <button className="btn btn-primary" onClick={() => navigate('/loans')}>Back to Loans</button>
                </div>
            </div>
        );
    }

    const payments = getPayments().filter(p => p.loanId === id);
    const schedule = generateAmortization(loan.amount, loan.interestRate, loan.tenure);
    const totalInterest = schedule.reduce((s, r) => s + r.interest, 0);
    const pieData = [
        { name: 'Principal', value: loan.amount, color: '#818cf8' },
        { name: 'Interest', value: totalInterest, color: '#f472b6' },
    ];

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button className="btn-icon" onClick={() => navigate('/loans')}><ArrowLeft size={18} /></button>
                    <div>
                        <h1>Loan {loan.id}</h1>
                        <p>{loan.type} Loan — {loan.customerName}</p>
                    </div>
                </div>
                <span className={`badge badge-${loan.status}`} style={{ fontSize: '0.85rem', padding: '6px 16px' }}>{loan.status}</span>
            </div>

            {/* Overdue Warning Banner */}
            {isOverdue(loan) && (() => {
                const info = getLoanOverdueInfo(loan);
                return (
                    <div className="card-section fade-in" style={{
                        background: 'rgba(248,113,113,0.08)',
                        border: '1px solid rgba(248,113,113,0.3)',
                        marginBottom: 24,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(248,113,113,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <AlertTriangle size={22} color="#f87171" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, color: '#f87171', fontSize: '1rem' }}>
                                        EMI Overdue by {info.days} days
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        Due: {formatDate(loan.nextPayment)} · Penalty: {formatCurrency(info.penalty)}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Due Now</div>
                                    <div style={{ fontWeight: 800, color: '#f87171', fontSize: '1.2rem' }}>{formatCurrency(info.totalDue)}</div>
                                </div>
                                <button className="btn" style={{ background: '#f87171', color: 'white' }}
                                    onClick={() => navigate('/payments')}>Collect Payment</button>
                            </div>
                        </div>
                    </div>
                );
            })()}

            <div className="grid-2">
                {/* Loan Info */}
                <div className="card-section fade-in">
                    <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={18} color="var(--accent-primary)" /> Loan Details
                    </h3>
                    <div className="info-row"><span className="info-label">Loan ID</span><span className="info-value">{loan.id}</span></div>
                    <div className="info-row"><span className="info-label">Type</span><span className="info-value">{loan.type}</span></div>
                    <div className="info-row"><span className="info-label">Amount</span><span className="info-value">{formatCurrency(loan.amount)}</span></div>
                    <div className="info-row"><span className="info-label">Interest Rate</span><span className="info-value">{loan.interestRate}% p.a.</span></div>
                    <div className="info-row"><span className="info-label">Tenure</span><span className="info-value">{loan.tenure} months</span></div>
                    <div className="info-row"><span className="info-label">Monthly EMI</span><span className="info-value" style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{formatCurrency(loan.emi)}</span></div>
                    <div className="info-row"><span className="info-label">Disbursed Date</span><span className="info-value">{formatDate(loan.disbursedDate)}</span></div>
                    <div className="info-row"><span className="info-label">Total Paid</span><span className="info-value" style={{ color: 'var(--accent-secondary)' }}>{formatCurrency(loan.totalPaid)}</span></div>
                    <div className="info-row"><span className="info-label">Outstanding</span><span className="info-value" style={{ color: 'var(--accent-warning)' }}>{formatCurrency(loan.remainingAmount)}</span></div>
                    <div className="info-row"><span className="info-label">Next EMI Due</span><span className="info-value" style={{ color: isOverdue(loan) ? '#f87171' : 'var(--text-primary)', fontWeight: isOverdue(loan) ? 700 : 400 }}>{formatDate(loan.nextPayment)}{isOverdue(loan) ? ' ⚠ OVERDUE' : ''}</span></div>
                    <div className="info-row"><span className="info-label">EMIs Paid</span><span className="info-value">{loan.paidEMIs || 0} of {loan.tenure}</span></div>
                    {(loan.totalPenalty || 0) > 0 && <div className="info-row"><span className="info-label">Penalty Paid</span><span className="info-value" style={{ color: '#f87171' }}>{formatCurrency(loan.totalPenalty)}</span></div>}
                </div>

                {/* Principal vs Interest */}
                <div className="card-section fade-in">
                    <h3 style={{ marginBottom: 16 }}>Payment Breakdown</h3>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <ResponsiveContainer width="50%" height={180}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={4} dataKey="value">
                                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                </Pie>
                                <Tooltip formatter={v => formatCurrency(v)} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div>
                            {pieData.map(p => (
                                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color }} />
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.name}</div>
                                        <div style={{ fontWeight: 600 }}>{formatCurrency(p.value)}</div>
                                    </div>
                                </div>
                            ))}
                            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Payable</div>
                                <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{formatCurrency(loan.amount + totalInterest)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment History */}
            {payments.length > 0 && (
                <div className="card-section fade-in">
                    <div className="card-section-header">
                        <h3><CreditCard size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />Payment History</h3>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead><tr><th>Payment ID</th><th>Date</th><th>Amount</th><th>Method</th><th>Type</th><th>Status</th></tr></thead>
                            <tbody>
                                {payments.map(p => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{p.id}</td>
                                        <td>{formatDate(p.date)}</td>
                                        <td style={{ fontWeight: 500 }}>{formatCurrency(p.amount)}</td>
                                        <td>{p.method}</td>
                                        <td><span style={{ padding: '2px 10px', borderRadius: 'var(--radius-full)', background: 'var(--bg-hover)', fontSize: '0.8rem' }}>{p.type}</span></td>
                                        <td><span className="badge badge-completed">{p.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Amortization */}
            <div className="card-section fade-in">
                <div className="card-section-header">
                    <h3><TrendingUp size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />Amortization Schedule</h3>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{schedule.length} months</span>
                </div>
                <div className="table-container" style={{ maxHeight: 400, overflowY: 'auto' }}>
                    <table>
                        <thead><tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
                        <tbody>
                            {schedule.slice(0, 12).map(row => (
                                <tr key={row.month}>
                                    <td>{row.month}</td>
                                    <td>{formatCurrency(row.emi)}</td>
                                    <td>{formatCurrency(row.principal)}</td>
                                    <td style={{ color: 'var(--accent-pink)' }}>{formatCurrency(row.interest)}</td>
                                    <td style={{ fontWeight: 500 }}>{formatCurrency(row.balance)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {schedule.length > 12 && (
                    <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        Showing 12 of {schedule.length} months
                    </div>
                )}
            </div>
        </div>
    );
}
