import { useState, useEffect } from 'react';
import axios from 'axios';

const POLICY_URL = import.meta.env.VITE_POLICY_URL || 'http://localhost:4003';
const RISK_URL   = import.meta.env.VITE_RISK_URL   || 'http://localhost:4004';

const policyApi = axios.create({ baseURL: POLICY_URL });
const riskApi   = axios.create({ baseURL: RISK_URL });

function Tabs({ active, onChange }) {
  const tabs = ['Policies', 'Quotes', 'Risk Report', 'Events'];
  return (
    <div className="tabs">
      {tabs.map(t => (
        <button key={t} className={`tab ${active===t?'active':''}`} onClick={() => onChange(t)}>{t}</button>
      ))}
    </div>
  );
}

function PoliciesView() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { policyApi.get('/api/policies').then(r => setPolicies(r.data.data.policies)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loader">Loading...</div>;
  return (
    <table className="data-table">
      <thead><tr><th>Policy ID</th><th>Customer</th><th>Type</th><th>Status</th><th>Coverage</th><th>Premium/mo</th><th>Expires</th></tr></thead>
      <tbody>{policies.map(p => (
        <tr key={p.policyId}>
          <td><code>{p.policyId}</code></td><td><code>{p.customerId}</code></td>
          <td><span className={`badge badge-${p.policyType}`}>{p.policyType}</span></td>
          <td><span className={`status status-${p.status.toLowerCase()}`}>{p.status}</span></td>
          <td>${p.coverageAmount?.toLocaleString()}</td><td>${p.premium?.toFixed(2)}</td>
          <td>{new Date(p.endDate).toLocaleDateString()}</td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function QuotesView() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { policyApi.get('/api/quotes').then(r => setQuotes(r.data.data.quotes)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loader">Loading...</div>;
  return (
    <table className="data-table">
      <thead><tr><th>Quote ID</th><th>Customer</th><th>Type</th><th>Coverage</th><th>Est. Premium</th><th>Status</th><th>Expires</th></tr></thead>
      <tbody>{quotes.map(q => (
        <tr key={q.quoteId}>
          <td><code>{q.quoteId}</code></td><td><code>{q.customerId}</code></td>
          <td><span className={`badge badge-${q.policyType}`}>{q.policyType}</span></td>
          <td>${q.coverageAmount?.toLocaleString()}</td><td>${q.estimatedPremium?.toFixed(2)}</td>
          <td><span className={`status status-${q.status.toLowerCase()}`}>{q.status}</span></td>
          <td>{new Date(q.expiresAt).toLocaleDateString()}</td>
        </tr>
      ))}</tbody>
    </table>
  );
}

function RiskReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { riskApi.get('/api/reports/risk').then(r => setReport(r.data.data.report)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loader">Loading...</div>;
  if (!report) return <div className="empty-state">No report available</div>;
  return (
    <div>
      <div className="report-meta">Report: <code>{report.reportId}</code> | Generated: {new Date(report.generatedAt).toLocaleString()}</div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value">{report.summary.totalEvents}</div><div className="stat-label">Total Events</div></div>
        <div className="stat-card"><div className="stat-value">{report.summary.policiesCreated}</div><div className="stat-label">Policies Created</div></div>
        <div className="stat-card"><div className="stat-value">{report.summary.policiesUpdated}</div><div className="stat-label">Policies Updated</div></div>
        <div className="stat-card"><div className="stat-value">{report.summary.totalCustomers}</div><div className="stat-label">Total Customers</div></div>
      </div>
      <h3 style={{margin:'1.5rem 0 1rem'}}>Risk Breakdown by Type</h3>
      <table className="data-table">
        <thead><tr><th>Type</th><th>Count</th><th>Total Coverage</th><th>Total Premium</th></tr></thead>
        <tbody>{Object.entries(report.riskBreakdown || {}).map(([type, data]) => (
          <tr key={type}><td><span className={`badge badge-${type}`}>{type}</span></td><td>{data.count}</td><td>${data.totalCoverage?.toLocaleString()}</td><td>${data.totalPremium?.toFixed(2)}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function EventsView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { riskApi.get('/api/events?limit=50').then(r => setEvents(r.data.data.events)).finally(() => setLoading(false)); }, []);
  if (loading) return <div className="loader">Loading...</div>;
  return (
    <table className="data-table">
      <thead><tr><th>Event ID</th><th>Type</th><th>Policy</th><th>Customer</th><th>Received</th></tr></thead>
      <tbody>{events.map(e => (
        <tr key={e.id}><td><code>{e.id}</code></td><td>{e.eventType}</td><td><code>{e.payload?.policyId}</code></td><td><code>{e.payload?.customerId}</code></td><td>{new Date(e.receivedAt).toLocaleString()}</td></tr>
      ))}</tbody>
    </table>
  );
}

export default function App() {
  const [tab, setTab] = useState('Policies');
  return (
    <div className="dashboard">
      <nav className="dash-nav">
        <div className="dash-brand"><span className="brand-dot">&#9679;</span> LakesideMutual <span className="brand-tag">Policy &amp; Risk</span></div>
      </nav>
      <main className="dash-main">
        <h1 className="dash-title">Policy &amp; Risk Dashboard</h1>
        <Tabs active={tab} onChange={setTab} />
        <div className="tab-content">
          {tab === 'Policies' && <PoliciesView />}
          {tab === 'Quotes' && <QuotesView />}
          {tab === 'Risk Report' && <RiskReport />}
          {tab === 'Events' && <EventsView />}
        </div>
      </main>
    </div>
  );
}
