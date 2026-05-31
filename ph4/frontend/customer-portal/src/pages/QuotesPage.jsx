import { useState, useEffect } from 'react';
import { insuranceAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function QuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ policyType:'home', coverageAmount:500000, deductible:1000, startDate:'' });
  const [submitting, setSubmitting] = useState(false);

  const loadQuotes = async () => {
    try {
      const r = await insuranceAPI.getQuotes();
      setQuotes(r.data.data.quotes || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadQuotes(); }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await insuranceAPI.requestQuote({
        ...form, coverageAmount: Number(form.coverageAmount), deductible: Number(form.deductible),
      });
      toast.success('Quote requested!');
      setShowForm(false);
      loadQuotes();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const set = (k) => (e) => setForm({...form, [k]: e.target.value});

  return (
    <div className="page">
      <div className="page-header">
        <h1>Insurance Quotes</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Quote'}
        </button>
      </div>

      {showForm && (
        <div className="card card-highlight">
          <h2>Request a Quote</h2>
          <form onSubmit={handleRequest}>
            <div className="form-row">
              <div className="form-group"><label>Policy Type</label>
                <select value={form.policyType} onChange={set('policyType')}>
                  <option value="home">Home</option><option value="life">Life</option>
                  <option value="auto">Auto</option><option value="health">Health</option>
                </select></div>
              <div className="form-group"><label>Coverage Amount ($)</label>
                <input type="number" value={form.coverageAmount} onChange={set('coverageAmount')} min="10000" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Deductible ($)</label>
                <input type="number" value={form.deductible} onChange={set('deductible')} min="0" /></div>
              <div className="form-group"><label>Start Date</label>
                <input type="date" value={form.startDate} onChange={set('startDate')} /></div>
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Requesting...' : 'Get Quote'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div className="loader">Loading...</div> : quotes.length === 0 ? (
        <div className="empty-state"><p>No quotes yet. Request your first quote!</p></div>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead><tr><th>Quote ID</th><th>Type</th><th>Coverage</th><th>Premium/mo</th><th>Status</th><th>Expires</th></tr></thead>
            <tbody>
              {quotes.map(q => (
                <tr key={q.quoteId}>
                  <td><code>{q.quoteId}</code></td>
                  <td><span className={`badge badge-${q.policyType}`}>{q.policyType}</span></td>
                  <td>${q.coverageAmount?.toLocaleString()}</td>
                  <td>${q.estimatedPremium?.toFixed(2)}</td>
                  <td><span className={`status status-${q.status.toLowerCase()}`}>{q.status}</span></td>
                  <td>{new Date(q.expiresAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
