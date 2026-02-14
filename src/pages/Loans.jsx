import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Eye, Trash2, AlertTriangle } from 'lucide-react';
import { getLoans, deleteLoan, updateLoanStatus, isOverdue, getDaysOverdue, calculatePenalty, formatCurrency, formatDate } from '../data/data';
import { useAuth } from '../context/AuthContext';

const tabs = ['All', 'Active', 'Pending', 'Overdue', 'Completed', 'Rejected'];

export default function Loans() {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [, forceUpdate] = useState(0);
    const navigate = useNavigate();
    const { isAdmin } = useAuth();

    const allLoans = getLoans();

    const filtered = allLoans.filter(loan => {
        let matchTab = true;
        if (activeTab === 'Overdue') matchTab = loan.status === 'active' && isOverdue(loan);
        else if (activeTab !== 'All') matchTab = loan.status === activeTab.toLowerCase();

        const matchSearch = (loan.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
            loan.id.toLowerCase().includes(search.toLowerCase()) ||
            (loan.type || '').toLowerCase().includes(search.toLowerCase());
        return matchTab && matchSearch;
    });

    const overdueCount = allLoans.filter(l => l.status === 'active' && isOverdue(l)).length;

    const tabCounts = {
        All: allLoans.length,
        Active: allLoans.filter(l => l.status === 'active').length,
        Pending: allLoans.filter(l => l.status === 'pending').length,
        Overdue: overdueCount,
        Completed: allLoans.filter(l => l.status === 'completed').length,
        Rejected: allLoans.filter(l => l.status === 'rejected').length,
    };

    const handleDelete = (e, id) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this loan?')) {
            deleteLoan(id);
            forceUpdate(n => n + 1);
        }
    };

    const handleApprove = (e, id) => {
        e.stopPropagation();
        updateLoanStatus(id, 'active');
        forceUpdate(n => n + 1);
    };

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Loan Management</h1>
                    <p>View and manage all loan applications</p>
                </div>
                {isAdmin && <button className="btn btn-primary" onClick={() => navigate('/apply')}><Plus size={16} /> New Loan</button>}
            </div>

            {/* Tabs */}
            <div className="tabs fade-in">
                {tabs.map(tab => (
                    <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                        style={{ color: tab === 'Overdue' && overdueCount > 0 ? '#f87171' : undefined }}>
                        {tab === 'Overdue' && overdueCount > 0 && <AlertTriangle size={14} style={{ marginRight: 4 }} />}
                        {tab}
                        <span style={{
                            marginLeft: 6, padding: '1px 8px', borderRadius: 'var(--radius-full)',
                            background: tab === 'Overdue' && overdueCount > 0
                                ? 'rgba(248,113,113,0.2)' : activeTab === tab ? 'rgba(255,255,255,0.2)' : 'var(--bg-hover)',
                            color: tab === 'Overdue' && overdueCount > 0 ? '#f87171' : undefined,
                            fontSize: '0.75rem', fontWeight: tab === 'Overdue' && overdueCount > 0 ? 700 : 400,
                        }}>
                            {tabCounts[tab]}
                        </span>
                    </button>
                ))}
            </div>

            {/* Search */}
            <div style={{ marginBottom: 24, display: 'flex', gap: 12 }} className="fade-in">
                <div className="search-container" style={{ flex: 1, maxWidth: 400 }}>
                    <Search size={16} />
                    <input type="text" className="input-field" placeholder="Search by name, ID, or type..."
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            {/* Table */}
            <div className="card-section fade-in">
                {filtered.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Loan ID</th><th>Customer</th><th>Type</th><th>Amount</th><th>Interest</th>
                                    <th>EMI</th><th>Next Due</th><th>Status</th><th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(loan => {
                                    const overdue = loan.status === 'active' && isOverdue(loan);
                                    const daysOver = overdue ? getDaysOverdue(loan) : 0;
                                    const penalty = overdue ? calculatePenalty(loan) : 0;
                                    return (
                                        <tr key={loan.id} className="clickable-row" onClick={() => navigate(`/loans/${loan.id}`)}
                                            style={{ background: overdue ? 'rgba(248,113,113,0.04)' : undefined }}>
                                            <td style={{ fontWeight: 600, color: overdue ? '#f87171' : 'var(--accent-primary)' }}>{loan.id}</td>
                                            <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{loan.customerName}</td>
                                            <td>
                                                <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', background: 'var(--bg-hover)', fontSize: '0.8rem' }}>{loan.type}</span>
                                            </td>
                                            <td style={{ fontWeight: 500 }}>{formatCurrency(loan.amount)}</td>
                                            <td>{loan.interestRate}%</td>
                                            <td style={{ fontWeight: 500 }}>{formatCurrency(loan.emi)}</td>
                                            <td>
                                                {loan.nextPayment ? (
                                                    <div>
                                                        <div style={{ fontSize: '0.85rem' }}>{formatDate(loan.nextPayment)}</div>
                                                        {overdue && (
                                                            <div style={{ fontSize: '0.75rem', color: '#f87171', fontWeight: 600, marginTop: 2 }}>
                                                                ⚠ {daysOver}d overdue · +{formatCurrency(penalty)} penalty
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : '—'}
                                            </td>
                                            <td>
                                                {overdue ? (
                                                    <span className="badge" style={{
                                                        background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.3)',
                                                        animation: 'pulse 2s infinite',
                                                    }}>
                                                        ⚠ Overdue
                                                    </span>
                                                ) : (
                                                    <span className={`badge badge-${loan.status}`}>{loan.status}</span>
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                                                    <button className="btn-icon" onClick={() => navigate(`/loans/${loan.id}`)}>
                                                        <Eye size={15} />
                                                    </button>
                                                    {isAdmin && loan.status === 'pending' && (
                                                        <button className="btn btn-sm btn-success" onClick={e => handleApprove(e, loan.id)}>Approve</button>
                                                    )}
                                                    {isAdmin && (
                                                        <button className="btn-icon" style={{ color: 'var(--accent-danger)' }} onClick={e => handleDelete(e, loan.id)}>
                                                            <Trash2 size={15} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <h3>No loans found</h3>
                        <p>{allLoans.length === 0 ? 'Click "New Loan" to create your first loan' : 'Try adjusting your search or filter'}</p>
                        {allLoans.length === 0 && isAdmin && (
                            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/apply')}>
                                <Plus size={16} /> Create First Loan
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
