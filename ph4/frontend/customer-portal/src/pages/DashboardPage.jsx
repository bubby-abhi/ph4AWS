import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profileAPI, insuranceAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [customer, setCustomer] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profRes, polRes] = await Promise.all([
          profileAPI.getMe(),
          insuranceAPI.getPolicies().catch(() => ({ data: { data: { policies: [] } } })),
        ]);
        setCustomer(profRes.data.data.customer);
        setPolicies(polRes.data.data.policies || []);
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="page"><div className="loader">Loading...</div></div>;

  const activePolicies = policies.filter(p => p.status === 'ACTIVE');

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome, {customer?.firstname}</h1>
        <p>Your insurance dashboard</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{policies.length}</div>
          <div className="stat-label">Total Policies</div>
        </div>
        <div className="stat-card stat-active">
          <div className="stat-value">{activePolicies.length}</div>
          <div className="stat-label">Active Policies</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {activePolicies.reduce((sum, p) => sum + (p.premium || 0), 0).toFixed(2)}
          </div>
          <div className="stat-label">Monthly Premium</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {(activePolicies.reduce((sum, p) => sum + (p.coverageAmount || 0), 0) / 1000).toFixed(0)}K
          </div>
          <div className="stat-label">Total Coverage</div>
        </div>
      </div>

      <div className="section-row">
        <div className="card">
          <div className="card-header">
            <h2>Your Profile</h2>
            <Link to="/profile" className="btn-link">Edit</Link>
          </div>
          <div className="profile-info">
            <div><span className="label">Name:</span> {customer?.firstname} {customer?.lastname}</div>
            <div><span className="label">Email:</span> {customer?.email}</div>
            <div><span className="label">Phone:</span> {customer?.phoneNumber || 'Not set'}</div>
            <div><span className="label">Address:</span> {customer?.address?.streetAddress}, {customer?.address?.postalCode} {customer?.address?.city}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="actions-list">
            <Link to="/quotes" className="action-item">
              <span className="action-icon">&#9733;</span>
              <div><strong>Request a Quote</strong><br /><small>Get an insurance estimate</small></div>
            </Link>
            <Link to="/policies" className="action-item">
              <span className="action-icon">&#9830;</span>
              <div><strong>View Policies</strong><br /><small>Manage your coverage</small></div>
            </Link>
            <Link to="/profile" className="action-item">
              <span className="action-icon">&#9998;</span>
              <div><strong>Update Profile</strong><br /><small>Edit your information</small></div>
            </Link>
          </div>
        </div>
      </div>

      {activePolicies.length > 0 && (
        <div className="card">
          <h2>Active Policies</h2>
          <table className="data-table">
            <thead><tr><th>Policy ID</th><th>Type</th><th>Coverage</th><th>Premium/mo</th><th>Expires</th></tr></thead>
            <tbody>
              {activePolicies.map(p => (
                <tr key={p.policyId}>
                  <td><code>{p.policyId}</code></td>
                  <td><span className={`badge badge-${p.policyType}`}>{p.policyType}</span></td>
                  <td>${p.coverageAmount?.toLocaleString()}</td>
                  <td>${p.premium?.toFixed(2)}</td>
                  <td>{new Date(p.endDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
