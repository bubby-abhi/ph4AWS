import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({
    email:'', password:'', firstname:'', lastname:'',
    streetAddress:'', postalCode:'', city:'',
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.register({
        email: form.email, password: form.password,
        firstname: form.firstname, lastname: form.lastname,
        address: { streetAddress: form.streetAddress, postalCode: form.postalCode, city: form.city },
      });
      login(res.data.data.token, res.data.data.user);
      toast.success('Account created! Welcome!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm({...form, [k]: e.target.value});

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <h1>Create Account</h1>
        <p className="auth-sub">Join LakesideMutual</p>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>First Name</label>
              <input required value={form.firstname} onChange={set('firstname')} placeholder="Priya" /></div>
            <div className="form-group"><label>Last Name</label>
              <input required value={form.lastname} onChange={set('lastname')} placeholder="Sharma" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Email</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="priya@example.com" /></div>
            <div className="form-group"><label>Password</label>
              <input type="password" required minLength={6} value={form.password} onChange={set('password')} placeholder="Min 6 chars" /></div>
          </div>
          <div className="form-group"><label>Street Address</label>
            <input required value={form.streetAddress} onChange={set('streetAddress')} placeholder="MG Road 100" /></div>
          <div className="form-row">
            <div className="form-group"><label>Postal Code</label>
              <input required value={form.postalCode} onChange={set('postalCode')} placeholder="500001" /></div>
            <div className="form-group"><label>City</label>
              <input required value={form.city} onChange={set('city')} placeholder="Hyderabad" /></div>
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
