import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, User, FileText, Upload, ClipboardCheck } from 'lucide-react';
import { loanTypes, addLoan, getCustomers, addCustomer } from '../data/data';

const steps = [
    { icon: User, label: 'Personal Info' },
    { icon: FileText, label: 'Loan Details' },
    { icon: Upload, label: 'Documents' },
    { icon: ClipboardCheck, label: 'Review' },
];

export default function LoanApplication() {
    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: '', email: '', phone: '', address: '', occupation: '', income: '',
        loanType: 'Personal', amount: '', interestRate: '', tenure: '', purpose: '',
    });

    const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

    const validateStep = () => {
        setError('');
        if (step === 0) {
            if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
                setError('Full Name, Email, and Phone are required.');
                return false;
            }
        }
        if (step === 1) {
            if (!form.amount || Number(form.amount) <= 0) {
                setError('Please enter a valid loan amount.');
                return false;
            }
            if (!form.interestRate || Number(form.interestRate) <= 0) {
                setError('Please enter the interest rate.');
                return false;
            }
            if (!form.tenure || Number(form.tenure) <= 0) {
                setError('Please enter the loan tenure.');
                return false;
            }
        }
        return true;
    };

    const handleNext = () => {
        if (validateStep()) {
            setStep(step + 1);
        }
    };

    const handleSubmit = () => {
        // Create or find customer
        let customers = getCustomers();
        let customer = customers.find(c => c.email === form.email);
        if (!customer) {
            customer = addCustomer({
                name: form.fullName,
                email: form.email,
                phone: form.phone,
                address: form.address,
                occupation: form.occupation,
                income: Number(form.income) || 0,
            });
        }

        // Create loan
        addLoan({
            customerId: customer.id,
            customerName: form.fullName,
            type: form.loanType,
            amount: form.amount,
            interestRate: form.interestRate,
            tenure: form.tenure,
            purpose: form.purpose,
        });

        setSubmitted(true);
        setTimeout(() => navigate('/loans'), 2500);
    };

    if (submitted) {
        return (
            <div className="page-wrapper">
                <div style={{ textAlign: 'center', padding: '80px 20px', animation: 'scaleIn 0.5s ease' }}>
                    <div style={{
                        width: 80, height: 80, borderRadius: '50%',
                        background: 'var(--gradient-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 24px',
                        boxShadow: '0 8px 25px rgba(16,185,129,0.4)',
                    }}>
                        <Check size={36} color="white" />
                    </div>
                    <h2 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Application Submitted!</h2>
                    <p style={{ color: 'var(--text-muted)', maxWidth: 400, margin: '0 auto' }}>
                        Your loan application has been saved. Redirecting to loans...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="page-wrapper">
            <div className="page-header fade-in">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button className="btn-icon" onClick={() => navigate('/loans')}><ArrowLeft size={18} /></button>
                    <div>
                        <h1>New Loan Application</h1>
                        <p>Fill in the details to apply for a new loan</p>
                    </div>
                </div>
            </div>

            {/* Stepper */}
            <div className="stepper fade-in" style={{ maxWidth: 600, margin: '0 auto 8px' }}>
                {steps.map((s, i) => {
                    const Icon = s.icon;
                    return (
                        <div key={i} style={{ display: 'contents' }}>
                            {i > 0 && <div className={`stepper-line ${i <= step ? 'completed' : ''}`} />}
                            <div className={`stepper-step ${i === step ? 'active' : i < step ? 'completed' : ''}`}>
                                <div className="step-circle">
                                    {i < step ? <Check size={16} /> : <Icon size={16} />}
                                </div>
                                <span className="step-label">{s.label}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Error */}
            {error && (
                <div style={{
                    maxWidth: 700, margin: '0 auto 16px',
                    background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
                    borderRadius: 'var(--radius-md)', padding: '10px 14px',
                    color: '#f87171', fontSize: '0.85rem',
                }}>{error}</div>
            )}

            {/* Form */}
            <div className="card-section fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
                {step === 0 && (
                    <div>
                        <h3 style={{ marginBottom: 20 }}>Personal Information</h3>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Full Name *</label>
                                <input className="input-field" placeholder="Enter full name" value={form.fullName} onChange={e => update('fullName', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Email *</label>
                                <input className="input-field" type="email" placeholder="Enter email" value={form.email} onChange={e => update('email', e.target.value)} />
                            </div>
                        </div>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Phone Number *</label>
                                <input className="input-field" placeholder="+91" value={form.phone} onChange={e => update('phone', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Occupation</label>
                                <input className="input-field" placeholder="E.g. Software Engineer" value={form.occupation} onChange={e => update('occupation', e.target.value)} />
                            </div>
                        </div>
                        <div className="input-group" style={{ marginBottom: 16 }}>
                            <label>Address</label>
                            <input className="input-field" placeholder="Full address" value={form.address} onChange={e => update('address', e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label>Annual Income (₹)</label>
                            <input className="input-field" type="number" placeholder="E.g. 1200000" value={form.income} onChange={e => update('income', e.target.value)} />
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div>
                        <h3 style={{ marginBottom: 20 }}>Loan Details</h3>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Loan Type *</label>
                                <select className="input-field" value={form.loanType} onChange={e => update('loanType', e.target.value)}>
                                    {loanTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Loan Amount (₹) *</label>
                                <input className="input-field" type="number" placeholder="E.g. 500000" value={form.amount} onChange={e => update('amount', e.target.value)} />
                            </div>
                        </div>
                        <div className="grid-2" style={{ marginBottom: 16 }}>
                            <div className="input-group">
                                <label>Interest Rate (% p.a.) *</label>
                                <input className="input-field" type="number" step="0.25" placeholder="E.g. 10" value={form.interestRate} onChange={e => update('interestRate', e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Tenure (Months) *</label>
                                <input className="input-field" type="number" placeholder="E.g. 36" value={form.tenure} onChange={e => update('tenure', e.target.value)} />
                            </div>
                        </div>
                        <div className="input-group">
                            <label>Purpose</label>
                            <input className="input-field" placeholder="Why do you need this loan?" value={form.purpose} onChange={e => update('purpose', e.target.value)} />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <h3 style={{ marginBottom: 20 }}>Upload Documents</h3>
                        {['Aadhar Card', 'PAN Card', 'Income Proof', 'Bank Statements'].map(doc => (
                            <div key={doc} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '16px 20px', marginBottom: 12,
                                background: 'var(--bg-input)', border: '1px dashed var(--border-color)',
                                borderRadius: 'var(--radius-md)',
                            }}>
                                <div>
                                    <div style={{ fontWeight: 500, marginBottom: 2 }}>{doc}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>PDF, JPG, PNG (max 5MB)</div>
                                </div>
                                <button className="btn btn-sm btn-secondary"><Upload size={14} /> Upload</button>
                            </div>
                        ))}
                    </div>
                )}

                {step === 3 && (
                    <div>
                        <h3 style={{ marginBottom: 20 }}>Review Application</h3>
                        <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', padding: 20 }}>
                            <div className="info-row"><span className="info-label">Full Name</span><span className="info-value">{form.fullName || '—'}</span></div>
                            <div className="info-row"><span className="info-label">Email</span><span className="info-value">{form.email || '—'}</span></div>
                            <div className="info-row"><span className="info-label">Phone</span><span className="info-value">{form.phone || '—'}</span></div>
                            <div className="info-row"><span className="info-label">Occupation</span><span className="info-value">{form.occupation || '—'}</span></div>
                            <div className="info-row"><span className="info-label">Annual Income</span><span className="info-value">{form.income ? `₹${Number(form.income).toLocaleString()}` : '—'}</span></div>
                            <div className="info-row"><span className="info-label">Loan Type</span><span className="info-value">{form.loanType}</span></div>
                            <div className="info-row"><span className="info-label">Loan Amount</span><span className="info-value" style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{form.amount ? `₹${Number(form.amount).toLocaleString()}` : '—'}</span></div>
                            <div className="info-row"><span className="info-label">Interest Rate</span><span className="info-value">{form.interestRate ? `${form.interestRate}%` : '—'}</span></div>
                            <div className="info-row"><span className="info-label">Tenure</span><span className="info-value">{form.tenure ? `${form.tenure} months` : '—'}</span></div>
                            <div className="info-row"><span className="info-label">Purpose</span><span className="info-value">{form.purpose || '—'}</span></div>
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    marginTop: 32, paddingTop: 20, borderTop: '1px solid var(--border-color)',
                }}>
                    <button className="btn btn-secondary" onClick={() => { setError(''); step > 0 && setStep(step - 1); }} disabled={step === 0}
                        style={{ opacity: step === 0 ? 0.4 : 1 }}>
                        <ArrowLeft size={16} /> Previous
                    </button>
                    {step < 3 ? (
                        <button className="btn btn-primary" onClick={handleNext}>
                            Next <ArrowRight size={16} />
                        </button>
                    ) : (
                        <button className="btn btn-success" onClick={handleSubmit}>
                            <Check size={16} /> Submit Application
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
