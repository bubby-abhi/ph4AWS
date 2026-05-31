import { useState, useEffect } from 'react';
import { insuranceAPI } from '../services/api';

export default function PoliciesPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    insuranceAPI.getPolicies()
      .then(r => setPolicies(r.data.data.policies || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header"><h1>My Policies</h1></div>

      {loading ? <div className="loader">Loading...</div> : policies.length === 0 ? (
        <div className="empty-state"><p>No policies yet. Accept a quote to get started.</p></div>
      ) : (
        <div className="policies-grid">
          {policies.map(p => (
            <div key={p.policyId} className={`policy-card policy-${p.status.toLowerCase()}`}>
              <div className="policy-header">
                <span className={`badge badge-${p.policyType}`}>{p.policyType}</span>
                <span className={`status status-${p.status.toLowerCase()}`}>{p.status}</span>
              </div>
              <div className="policy-id"><code>{p.policyId}</code></div>
              <div className="policy-details">
                <div className="policy-stat"><span className="label">Coverage</span><span className="value">${p.coverageAmount?.toLocaleString()}</span></div>
                <div className="policy-stat"><span className="label">Premium/mo</span><span className="value">${p.premium?.toFixed(2)}</span></div>
                <div className="policy-stat"><span className="label">Deductible</span><span className="value">${p.deductible?.toLocaleString()}</span></div>
                <div className="policy-stat"><span className="label">Valid</span><span className="value">{new Date(p.startDate).toLocaleDateString()} - {new Date(p.endDate).toLocaleDateString()}</span></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
