import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Eye, Download, Trash2 } from 'lucide-react';
import { getLoans, deleteLoan, updateLoanStatus, formatCurrency, formatDate } from '../data/data';

const tabs = ['All', 'Active', 'Pending', 'Completed', 'Rejected'];

export default function Loans() {
    const [activeTab, setActiveTab] = useState('All');
    const [search, setSearch] = useState('');
    const [, forceUpdate] = useState(0);
    const navigate = useNavigate();

    const allLoans = getLoans();

    const filtered = allLoans.filter(loan => {
        const matchTab = activeTab === 'All' || loan.status === activeTab.toLowerCase();
        const matchSearch = (loan.customerName || '').toLowerCase().includes(search.toLowerCase()) ||
            loan.id.toLowerCase().includes(search.toLowerCase()) ||
            (loan.type || '').toLowerCase().includes(search.toLowerCase());
        return matchTab && matchSearch;
    });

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
                <div style={{ display: 'flex', gap: 12 }}>
                    <button className="btn btn-primary" onClick={() => navigate('/apply')}><Plus size={16} /> New Loan</button>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs fade-in">
                {tabs.map(tab => (
                    <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                        {tab}
                        <span style={{
                            marginLeft: 6, padding: '1px 8px', borderRadius: 'var(--radius-full)',
                            background: activeTab === tab ? 'rgba(255,255,255,0.2)' : 'var(--bg-hover)',
                            fontSize: '0.75rem',
                        }}>
                            {tab === 'All' ? allLoans.length : allLoans.filter(l => l.status === tab.toLowerCase()).length}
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
                                    <th>Tenure</th><th>EMI</th><th>Status</th><th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(loan => (
                                    <tr key={loan.id} className="clickable-row" onClick={() => navigate(`/loans/${loan.id}`)}>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{loan.id}</td>
                                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{loan.customerName}</td>
                                        <td>
                                            <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', background: 'var(--bg-hover)', fontSize: '0.8rem' }}>{loan.type}</span>
                                        </td>
                                        <td style={{ fontWeight: 500 }}>{formatCurrency(loan.amount)}</td>
                                        <td>{loan.interestRate}%</td>
                                        <td>{loan.tenure} mo</td>
                                        <td style={{ fontWeight: 500 }}>{formatCurrency(loan.emi)}</td>
                                        <td><span className={`badge badge-${loan.status}`}>{loan.status}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                                                <button className="btn-icon" onClick={() => navigate(`/loans/${loan.id}`)}>
                                                    <Eye size={15} />
                                                </button>
                                                {loan.status === 'pending' && (
                                                    <button className="btn btn-sm btn-success" onClick={e => handleApprove(e, loan.id)}>
                                                        Approve
                                                    </button>
                                                )}
                                                <button className="btn-icon" style={{ color: 'var(--accent-danger)' }} onClick={e => handleDelete(e, loan.id)}>
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <h3>No loans found</h3>
                        <p>{allLoans.length === 0 ? 'Click "New Loan" to create your first loan application' : 'Try adjusting your search or filter criteria'}</p>
                        {allLoans.length === 0 && (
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
