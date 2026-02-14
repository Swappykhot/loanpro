import { useState } from 'react';
import { Search, Plus, CreditCard, Calendar, ArrowUpRight } from 'lucide-react';
import { getPayments, getLoans, addPayment, formatCurrency, formatDate } from '../data/data';

export default function Payments() {
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [, forceUpdate] = useState(0);

    // Modal form state
    const [payForm, setPayForm] = useState({ loanId: '', amount: '', date: '', method: 'Bank Transfer', type: 'EMI' });

    const allPayments = getPayments();
    const allLoans = getLoans().filter(l => l.status === 'active' || l.status === 'pending');

    const filtered = allPayments.filter(p =>
        (p.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.loanId.toLowerCase().includes(search.toLowerCase())
    );

    const totalCollected = allPayments.reduce((s, p) => s + p.amount, 0);
    const now = new Date();
    const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const thisMonth = allPayments.filter(p => (p.date || '').startsWith(thisMonthStr)).reduce((s, p) => s + p.amount, 0);

    const handleRecordPayment = () => {
        if (!payForm.loanId || !payForm.amount || Number(payForm.amount) <= 0 || !payForm.date) {
            alert('Please fill in all required fields (Loan, Amount, Date).');
            return;
        }
        const loan = getLoans().find(l => l.id === payForm.loanId);
        addPayment({
            loanId: payForm.loanId,
            customerId: loan?.customerId || '',
            customerName: loan?.customerName || '',
            amount: payForm.amount,
            date: payForm.date,
            method: payForm.method,
            type: payForm.type,
        });
        setPayForm({ loanId: '', amount: '', date: '', method: 'Bank Transfer', type: 'EMI' });
        setShowModal(false);
        forceUpdate(n => n + 1);
    };

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Payments</h1>
                    <p>Track and manage all loan payments</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Record Payment</button>
            </div>

            {/* Quick Stats */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div className="stat-card glass-card fade-in">
                    <div className="stat-icon" style={{ background: 'rgba(129,140,248,0.12)' }}>
                        <CreditCard size={22} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <div className="stat-value">{formatCurrency(totalCollected)}</div>
                    <div className="stat-label">Total Collected</div>
                </div>
                <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.1s' }}>
                    <div className="stat-icon" style={{ background: 'rgba(52,211,153,0.12)' }}>
                        <Calendar size={22} style={{ color: 'var(--accent-secondary)' }} />
                    </div>
                    <div className="stat-value">{formatCurrency(thisMonth)}</div>
                    <div className="stat-label">This Month</div>
                </div>
                <div className="stat-card glass-card fade-in" style={{ animationDelay: '0.2s' }}>
                    <div className="stat-icon" style={{ background: 'rgba(251,191,36,0.12)' }}>
                        <ArrowUpRight size={22} style={{ color: 'var(--accent-warning)' }} />
                    </div>
                    <div className="stat-value">{allPayments.length}</div>
                    <div className="stat-label">Total Transactions</div>
                </div>
            </div>

            {/* Search */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }} className="fade-in">
                <div className="search-container" style={{ flex: 1, maxWidth: 400 }}>
                    <Search size={16} />
                    <input type="text" className="input-field" placeholder="Search by customer, payment ID, or loan ID..."
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            {/* Table */}
            <div className="card-section fade-in">
                {filtered.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr><th>Payment ID</th><th>Customer</th><th>Loan ID</th><th>Amount</th><th>Date</th><th>Method</th><th>Type</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                {filtered.map(p => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{p.id}</td>
                                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{p.customerName}</td>
                                        <td>{p.loanId}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>{formatCurrency(p.amount)}</td>
                                        <td>{formatDate(p.date)}</td>
                                        <td>
                                            <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', background: 'var(--bg-hover)', fontSize: '0.8rem' }}>{p.method}</span>
                                        </td>
                                        <td>{p.type}</td>
                                        <td><span className="badge badge-completed">{p.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <CreditCard size={40} />
                        <h3>No payments recorded yet</h3>
                        <p>Click "Record Payment" to add the first payment</p>
                    </div>
                )}
            </div>

            {/* Record Payment Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Record Payment</h2>
                        {allLoans.length === 0 ? (
                            <div className="empty-state" style={{ padding: 20 }}>
                                <p>No loans available. Create a loan first.</p>
                                <button className="btn btn-secondary" style={{ marginTop: 12 }} onClick={() => setShowModal(false)}>Close</button>
                            </div>
                        ) : (
                            <>
                                <div className="input-group" style={{ marginBottom: 16 }}>
                                    <label>Loan *</label>
                                    <select className="input-field" value={payForm.loanId} onChange={e => setPayForm(f => ({ ...f, loanId: e.target.value }))}>
                                        <option value="">Select loan</option>
                                        {allLoans.map(l => (
                                            <option key={l.id} value={l.id}>{l.id} — {l.customerName} ({formatCurrency(l.emi)}/mo)</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid-2" style={{ marginBottom: 16 }}>
                                    <div className="input-group">
                                        <label>Amount (₹) *</label>
                                        <input className="input-field" type="number" placeholder="Enter amount"
                                            value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount: e.target.value }))} />
                                    </div>
                                    <div className="input-group">
                                        <label>Date *</label>
                                        <input className="input-field" type="date"
                                            value={payForm.date} onChange={e => setPayForm(f => ({ ...f, date: e.target.value }))} />
                                    </div>
                                </div>
                                <div className="grid-2" style={{ marginBottom: 16 }}>
                                    <div className="input-group">
                                        <label>Payment Method</label>
                                        <select className="input-field" value={payForm.method} onChange={e => setPayForm(f => ({ ...f, method: e.target.value }))}>
                                            <option>Bank Transfer</option>
                                            <option>UPI</option>
                                            <option>Auto Debit</option>
                                            <option>Cheque</option>
                                            <option>Cash</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label>Type</label>
                                        <select className="input-field" value={payForm.type} onChange={e => setPayForm(f => ({ ...f, type: e.target.value }))}>
                                            <option>EMI</option>
                                            <option>Prepayment</option>
                                            <option>Penalty</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                                    <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button className="btn btn-primary" onClick={handleRecordPayment}>Record Payment</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
