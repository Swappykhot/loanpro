import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Briefcase, IndianRupee, Calendar, Eye } from 'lucide-react';
import { getCustomer, getLoans, getPayments, formatCurrency, formatDate, getInitials } from '../data/data';

export default function CustomerDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const customer = getCustomer(id);

    if (!customer) {
        return (
            <div className="page-wrapper">
                <div className="empty-state">
                    <h3>Customer not found</h3>
                    <button className="btn btn-primary" onClick={() => navigate('/customers')}>Back to Customers</button>
                </div>
            </div>
        );
    }

    const customerLoans = getLoans().filter(l => l.customerId === id);
    const customerPayments = getPayments().filter(p => p.customerId === id);

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button className="btn-icon" onClick={() => navigate('/customers')}><ArrowLeft size={18} /></button>
                    <div>
                        <h1>{customer.name}</h1>
                        <p>Customer since {formatDate(customer.joinDate)}</p>
                    </div>
                </div>
                <span className={`badge badge-${customer.status}`} style={{ fontSize: '0.85rem', padding: '6px 16px' }}>{customer.status}</span>
            </div>

            <div className="grid-2">
                {/* Profile Card */}
                <div className="card-section fade-in" style={{ textAlign: 'center' }}>
                    <div className="avatar avatar-xl" style={{
                        background: 'var(--gradient-primary)', color: 'white',
                        margin: '0 auto 16px', boxShadow: '0 8px 25px rgba(99,102,241,0.4)',
                    }}>
                        {getInitials(customer.name)}
                    </div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: 4 }}>{customer.name}</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{customer.occupation || 'N/A'}</p>

                    <div style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, color: 'var(--text-secondary)' }}>
                            <Mail size={16} color="var(--accent-primary)" /> {customer.email}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, color: 'var(--text-secondary)' }}>
                            <Phone size={16} color="var(--accent-secondary)" /> {customer.phone}
                        </div>
                        {customer.address && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, color: 'var(--text-secondary)' }}>
                                <MapPin size={16} color="var(--accent-warning)" /> {customer.address}
                            </div>
                        )}
                        {customer.occupation && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, color: 'var(--text-secondary)' }}>
                                <Briefcase size={16} color="var(--accent-pink)" /> {customer.occupation}
                            </div>
                        )}
                        {customer.income > 0 && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, color: 'var(--text-secondary)' }}>
                                <IndianRupee size={16} color="var(--accent-cyan)" /> {formatCurrency(customer.income)} / year
                            </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
                            <Calendar size={16} color="var(--text-muted)" /> Joined {formatDate(customer.joinDate)}
                        </div>
                    </div>
                </div>

                {/* Stats + Loans */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                        <div className="stat-card glass-card fade-in">
                            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{customerLoans.length}</div>
                            <div className="stat-label">Total Loans</div>
                        </div>
                        <div className="stat-card glass-card fade-in">
                            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{customerLoans.filter(l => l.status === 'active').length}</div>
                            <div className="stat-label">Active</div>
                        </div>
                        <div className="stat-card glass-card fade-in">
                            <div className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--accent-primary)' }}>
                                {formatCurrency(customerLoans.reduce((s, l) => s + l.amount, 0))}
                            </div>
                            <div className="stat-label">Total Borrowed</div>
                        </div>
                        <div className="stat-card glass-card fade-in">
                            <div className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--accent-secondary)' }}>
                                {formatCurrency(customerLoans.reduce((s, l) => s + (l.totalPaid || 0), 0))}
                            </div>
                            <div className="stat-label">Total Paid</div>
                        </div>
                    </div>

                    <div className="card-section fade-in">
                        <div className="card-section-header"><h3>Loans</h3></div>
                        {customerLoans.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', padding: 16 }}>No loans found for this customer</p>
                        ) : (
                            customerLoans.map(loan => (
                                <div key={loan.id} className="clickable-row" onClick={() => navigate(`/loans/${loan.id}`)}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '14px 16px', borderBottom: '1px solid rgba(100,100,180,0.08)',
                                        borderRadius: 'var(--radius-sm)',
                                    }}>
                                    <div>
                                        <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{loan.id} — {loan.type}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatCurrency(loan.amount)} · {loan.interestRate}% · {loan.tenure}mo</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span className={`badge badge-${loan.status}`}>{loan.status}</span>
                                        <button className="btn-icon"><Eye size={15} /></button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Payment History */}
            {customerPayments.length > 0 && (
                <div className="card-section fade-in">
                    <div className="card-section-header"><h3>Payment History</h3></div>
                    <div className="table-container">
                        <table>
                            <thead><tr><th>Payment</th><th>Loan</th><th>Amount</th><th>Date</th><th>Method</th><th>Status</th></tr></thead>
                            <tbody>
                                {customerPayments.map(p => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{p.id}</td>
                                        <td>{p.loanId}</td>
                                        <td style={{ fontWeight: 500, color: 'var(--accent-secondary)' }}>{formatCurrency(p.amount)}</td>
                                        <td>{formatDate(p.date)}</td>
                                        <td>{p.method}</td>
                                        <td><span className="badge badge-completed">{p.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
