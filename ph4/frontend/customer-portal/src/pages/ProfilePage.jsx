import { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [customer, setCustomer] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileAPI.getMe().then(r => {
      setCustomer(r.data.data.customer);
      setForm(r.data.data.customer);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load profile'); setLoading(false); });
  }, []);

  const handleSave = async () => {
    try {
      await profileAPI.updateMe({ firstname: form.firstname, lastname: form.lastname, email: form.email, phoneNumber: form.phoneNumber });
      if (form.address?.streetAddress !== customer.address?.streetAddress ||
          form.address?.postalCode !== customer.address?.postalCode ||
          form.address?.city !== customer.address?.city) {
        await profileAPI.updateAddress(form.address);
      }
      setCustomer(form);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const set = (k) => (e) => setForm({...form, [k]: e.target.value});
  const setAddr = (k) => (e) => setForm({...form, address: {...form.address, [k]: e.target.value}});

  if (loading) return <div className="page"><div className="loader">Loading...</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your Profile</h1>
        {!editing && <button className="btn-secondary" onClick={() => setEditing(true)}>Edit Profile</button>}
      </div>

      <div className="card">
        <div className="form-row">
          <div className="form-group"><label>First Name</label>
            <input value={form.firstname||''} onChange={set('firstname')} disabled={!editing} /></div>
          <div className="form-group"><label>Last Name</label>
            <input value={form.lastname||''} onChange={set('lastname')} disabled={!editing} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Email</label>
            <input value={form.email||''} onChange={set('email')} disabled={!editing} /></div>
          <div className="form-group"><label>Phone</label>
            <input value={form.phoneNumber||''} onChange={set('phoneNumber')} disabled={!editing} /></div>
        </div>
        <h3 style={{marginTop:'1.5rem',marginBottom:'0.75rem'}}>Address</h3>
        <div className="form-group"><label>Street</label>
          <input value={form.address?.streetAddress||''} onChange={setAddr('streetAddress')} disabled={!editing} /></div>
        <div className="form-row">
          <div className="form-group"><label>Postal Code</label>
            <input value={form.address?.postalCode||''} onChange={setAddr('postalCode')} disabled={!editing} /></div>
          <div className="form-group"><label>City</label>
            <input value={form.address?.city||''} onChange={setAddr('city')} disabled={!editing} /></div>
        </div>
        {editing && (
          <div className="form-actions">
            <button className="btn-primary" onClick={handleSave}>Save Changes</button>
            <button className="btn-ghost" onClick={() => { setForm(customer); setEditing(false); }}>Cancel</button>
          </div>
        )}
      </div>

      <div className="card card-muted">
        <p><strong>Customer ID:</strong> <code>{customer?.customerId}</code></p>
        <p><small>This ID is used by all services to identify you. It cannot be changed.</small></p>
      </div>
    </div>
  );
}
