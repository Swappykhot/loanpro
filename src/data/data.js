// ─── localStorage-backed Data Store ─────────────────────────────────────────

const KEYS = {
  customers: 'loanpro_customers',
  loans: 'loanpro_loans',
  payments: 'loanpro_payments',
};

function load(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Customers CRUD ─────────────────────────────────────────────────────────
export function getCustomers() { return load(KEYS.customers); }

export function getCustomer(id) { return load(KEYS.customers).find(c => c.id === id); }

export function addCustomer(customer) {
  const list = load(KEYS.customers);
  const id = 'C' + String(list.length + 1).padStart(3, '0');
  const entry = { ...customer, id, joinDate: new Date().toISOString().slice(0, 10), status: 'active' };
  list.push(entry);
  save(KEYS.customers, list);
  return entry;
}

export function deleteCustomer(id) {
  save(KEYS.customers, load(KEYS.customers).filter(c => c.id !== id));
}

// ─── Loans CRUD ─────────────────────────────────────────────────────────────
export function getLoans() { return load(KEYS.loans); }

export function getLoan(id) { return load(KEYS.loans).find(l => l.id === id); }

export function addLoan(loan) {
  const list = load(KEYS.loans);
  const id = 'L' + String(list.length + 1).padStart(3, '0');
  const emi = calculateEMI(Number(loan.amount), Number(loan.interestRate || 10), Number(loan.tenure));
  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const entry = {
    ...loan,
    id,
    amount: Number(loan.amount),
    interestRate: Number(loan.interestRate || 10),
    tenure: Number(loan.tenure),
    emi: Math.round(emi),
    status: 'pending',
    disbursedDate: '',
    nextPayment: '',
    paidEMIs: 0,
    totalPaid: 0,
    remainingAmount: Number(loan.amount),
    penaltyRate: Number(loan.penaltyRate) || 2, // 2% per month default
    totalPenalty: 0,
  };
  list.push(entry);
  save(KEYS.loans, list);
  return entry;
}

export function updateLoanStatus(id, status) {
  const list = load(KEYS.loans);
  const idx = list.findIndex(l => l.id === id);
  if (idx !== -1) {
    list[idx].status = status;
    if (status === 'active' && !list[idx].disbursedDate) {
      const today = new Date().toISOString().slice(0, 10);
      list[idx].disbursedDate = today;
      // Set first EMI due date = 1 month from disbursement
      const nextDate = new Date();
      nextDate.setMonth(nextDate.getMonth() + 1);
      list[idx].nextPayment = nextDate.toISOString().slice(0, 10);
    }
    save(KEYS.loans, list);
  }
}

export function deleteLoan(id) {
  save(KEYS.loans, load(KEYS.loans).filter(l => l.id !== id));
}

// ─── Overdue & Penalty Logic ────────────────────────────────────────────────
export function getDaysOverdue(loan) {
  if (loan.status !== 'active' || !loan.nextPayment) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(loan.nextPayment);
  dueDate.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function isOverdue(loan) {
  return getDaysOverdue(loan) > 0;
}

export function calculatePenalty(loan) {
  const days = getDaysOverdue(loan);
  if (days <= 0) return 0;
  const penaltyRate = loan.penaltyRate || 2;
  // Penalty = EMI × (penaltyRate% per month) × (days overdue / 30)
  return Math.round(loan.emi * (penaltyRate / 100) * (days / 30));
}

export function getOverdueLoans() {
  return getLoans().filter(l => l.status === 'active' && isOverdue(l));
}

export function getLoanOverdueInfo(loan) {
  const days = getDaysOverdue(loan);
  const penalty = calculatePenalty(loan);
  let severity = 'none';
  if (days > 90) severity = 'critical';
  else if (days > 30) severity = 'high';
  else if (days > 0) severity = 'warning';
  return { days, penalty, severity, totalDue: loan.emi + penalty };
}

// ─── Payments CRUD ──────────────────────────────────────────────────────────
export function getPayments() { return load(KEYS.payments); }

export function addPayment(payment) {
  const list = load(KEYS.payments);
  const id = 'P' + String(list.length + 1).padStart(3, '0');
  const entry = { ...payment, id, amount: Number(payment.amount), status: 'completed' };
  list.push(entry);
  save(KEYS.payments, list);

  // Update loan totals
  const loans = load(KEYS.loans);
  const lIdx = loans.findIndex(l => l.id === payment.loanId);
  if (lIdx !== -1) {
    loans[lIdx].totalPaid = (loans[lIdx].totalPaid || 0) + Number(payment.amount);
    loans[lIdx].paidEMIs = (loans[lIdx].paidEMIs || 0) + 1;
    loans[lIdx].remainingAmount = Math.max(0, loans[lIdx].amount - loans[lIdx].totalPaid);

    // Advance next payment date by 1 month
    if (loans[lIdx].nextPayment) {
      const nextDate = new Date(loans[lIdx].nextPayment);
      nextDate.setMonth(nextDate.getMonth() + 1);
      loans[lIdx].nextPayment = nextDate.toISOString().slice(0, 10);
    }

    // Track penalty paid
    if (payment.type === 'Penalty') {
      loans[lIdx].totalPenalty = (loans[lIdx].totalPenalty || 0) + Number(payment.amount);
    }

    if (loans[lIdx].remainingAmount <= 0) loans[lIdx].status = 'completed';
    save(KEYS.loans, loans);
  }
  return entry;
}

// ─── Clear all data ─────────────────────────────────────────────────────────
export function clearAllData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k));
}

// ─── Constants ──────────────────────────────────────────────────────────────
export const loanTypes = ['Personal', 'Home', 'Business', 'Vehicle', 'Education', 'Gold', 'Agriculture'];

// ─── Utility Functions ──────────────────────────────────────────────────────
export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function calculateEMI(principal, rate, tenureMonths) {
  const r = rate / 12 / 100;
  if (r === 0) return principal / tenureMonths;
  return (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
}

export function generateAmortization(principal, rate, tenureMonths) {
  const emi = calculateEMI(principal, rate, tenureMonths);
  const r = rate / 12 / 100;
  let balance = principal;
  const schedule = [];
  for (let i = 1; i <= tenureMonths; i++) {
    const interest = balance * r;
    const principalPart = emi - interest;
    balance -= principalPart;
    schedule.push({
      month: i,
      emi: Math.round(emi),
      principal: Math.round(principalPart),
      interest: Math.round(interest),
      balance: Math.max(0, Math.round(balance)),
    });
  }
  return schedule;
}

export function getStatusColor(status) {
  const colors = {
    active: '#34d399',
    completed: '#818cf8',
    pending: '#fbbf24',
    rejected: '#f87171',
    inactive: '#94a3b8',
  };
  return colors[status] || '#94a3b8';
}

export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
