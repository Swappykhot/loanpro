import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Phone } from 'lucide-react';
import { getCustomers, getLoans, addCustomer, formatCurrency, getInitials } from '../data/data';
import { useAuth } from '../context/AuthContext';

const avatarColors = [
    'var(--gradient-primary)', 'var(--gradient-secondary)', 'var(--gradient-warm)',
    'var(--gradient-gold)', 'var(--gradient-cyan)',
];

export default function Customers() {
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [, forceUpdate] = useState(0);
    const navigate = useNavigate();
    const { isAdmin } = useAuth();

    const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', occupation: '', income: '' });

    const customers = getCustomers();
    const allLoans = getLoans();

    const filtered = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase())
    );

    const handleAddCustomer = () => {
        if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
            alert('Name, Email, and Phone are required.');
            return;
        }
        addCustomer({
            name: form.name,
            email: form.email,
            phone: form.phone,
            address: form.address,
            occupation: form.occupation,
            income: Number(form.income) || 0,
        });
        setForm({ name: '', email: '', phone: '', address: '', occupation: '', income: '' });
        setShowModal(false);
        forceUpdate(n => n + 1);
    };

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div>
                    <h1>Customers</h1>
                    <p>Manage your customer directory</p>
                </div>
                {isAdmin && <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Add Customer</button>}
            </div>

            {/* Search */}
            <div style={{ marginBottom: 24 }} className="fade-in">
                <div className="search-container" style={{ maxWidth: 400 }}>
                    <Search size={16} />
                    <input type="text" className="input-field" placeholder="Search customers..."
                        value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            {/* Customer Grid */}
            {filtered.length > 0 ? (
                <div className="grid-3">
                    {filtered.map((customer, i) => {
                        const customerLoans = allLoans.filter(l => l.customerId === customer.id);
                        const totalLoanAmount = customerLoans.reduce((s, l) => s + l.amount, 0);
                        return (
                            <div key={customer.id} className="customer-card glass-card fade-in"
                                style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', animationDelay: `${i * 0.05}s`, opacity: 0 }}
                                onClick={() => navigate(`/customers/${customer.id}`)}>
                                <div className="avatar avatar-xl" style={{
                                    background: avatarColors[i % avatarColors.length], color: 'white',
                                    marginBottom: 12, boxShadow: 'var(--shadow-md)',
                                }}>
                                    {getInitials(customer.name)}
                                </div>
                                <h4 style={{ fontWeight: 600, marginBottom: 2 }}>{customer.name}</h4>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>{customer.occupation || 'N/A'}</p>
                                <span className={`badge badge-${customer.status}`} style={{ marginBottom: 12 }}>{customer.status}</span>

                                <div style={{ width: '100%', borderTop: '1px solid var(--border-color)', paddingTop: 14, display: 'flex', justifyContent: 'space-around' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{customerLoans.length}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Loans</div>
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{formatCurrency(totalLoanAmount)}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total</div>
                                    </div>
                                </div>

                                <div style={{ width: '100%', marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        <Phone size={12} /> {customer.phone}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="card-section">
                    <div className="empty-state">
                        <h3>{customers.length === 0 ? 'No customers yet' : 'No results found'}</h3>
                        <p>{customers.length === 0 ? 'Click "Add Customer" to create your first customer' : 'Try a different search'}</p>
                        {customers.length === 0 && isAdmin && (
                            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>
                                <Plus size={16} /> Add First Customer
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Add Customer Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Add Customer</h2>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Full Name *</label>
                                <input className="input-field" placeholder="Enter name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                            </div>
                            <div className="input-group">
                                <label>Email *</label>
                                <input className="input-field" type="email" placeholder="Enter email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                            </div>
                        </div>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Phone *</label>
                                <input className="input-field" placeholder="+91" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                            </div>
                            <div className="input-group">
                                <label>Occupation</label>
                                <input className="input-field" placeholder="E.g. Engineer" value={form.occupation} onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))} />
                            </div>
                        </div>
                        <div className="input-group" style={{ marginBottom: 16 }}>
                            <label>Address</label>
                            <input className="input-field" placeholder="Full address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
                        </div>
                        <div className="input-group" style={{ marginBottom: 16 }}>
                            <label>Annual Income (₹)</label>
                            <input className="input-field" type="number" placeholder="E.g. 1200000" value={form.income} onChange={e => setForm(f => ({ ...f, income: e.target.value }))} />
                        </div>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddCustomer}>Add Customer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
