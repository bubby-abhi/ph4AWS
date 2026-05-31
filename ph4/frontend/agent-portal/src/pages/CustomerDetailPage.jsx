import { useState, useEffect } from 'react';
import { customerAPI } from '../services/api';

export default function CustomerDetailPage({ customerId, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerAPI.getDetail(customerId)
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [customerId]);

  if (loading) return <div className="loader">Loading...</div>;
  if (!data) return <div className="empty-state">Customer not found</div>;

  const { customer, policies } = data;

  return (
    <div>
      <button className="btn-back" onClick={onBack}>&larr; Back to list</button>

      <div className="detail-header">
        <div className="detail-avatar">{customer.firstname[0]}{customer.lastname[0]}</div>
        <div>
          <h2>{customer.firstname} {customer.lastname}</h2>
          <code className="detail-id">{customer.customerId}</code>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Contact</h3>
          <div className="detail-row"><span>Email</span><span>{customer.email}</span></div>
          <div className="detail-row"><span>Phone</span><span>{customer.phoneNumber || '—'}</span></div>
          <div className="detail-row"><span>Birthday</span><span>{customer.birthday || '—'}</span></div>
        </div>
        <div className="detail-card">
          <h3>Address</h3>
          <div className="detail-row"><span>Street</span><span>{customer.address?.streetAddress}</span></div>
          <div className="detail-row"><span>Postal Code</span><span>{customer.address?.postalCode}</span></div>
          <div className="detail-row"><span>City</span><span>{customer.address?.city}</span></div>
        </div>
      </div>

      <div className="detail-card" style={{marginTop:'1.5rem'}}>
        <h3>Policies ({policies.length})</h3>
        {policies.length === 0 ? (
          <p className="text-muted">No policies found for this customer.</p>
        ) : (
          <table className="data-table">
            <thead><tr><th>Policy</th><th>Type</th><th>Status</th><th>Coverage</th><th>Premium/mo</th></tr></thead>
            <tbody>
              {policies.map(p => (
                <tr key={p.policyId}>
                  <td><code>{p.policyId}</code></td>
                  <td><span className={`badge badge-${p.policyType}`}>{p.policyType}</span></td>
                  <td><span className={`status status-${p.status.toLowerCase()}`}>{p.status}</span></td>
                  <td>${p.coverageAmount?.toLocaleString()}</td>
                  <td>${p.premium?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
