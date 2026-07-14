import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './ui/Modal';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { ROLES } from '../utils/constants';
import {
  isValidEmail,
  isValidIndianMobile,
  validateShopName,
} from '../utils/validators';

const EMPTY = { shopName: '', mobile: '', password: '', email: '' };

/**
 * Single register-or-login form shown as a modal on the landing page.
 * The same submission either creates a pending account or logs an approved
 * user in, based on the backend outcome.
 */
export default function AuthModal({ open, onClose }) {
  const { submitAuth } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // Persistent banner for pending/rejected/registered outcomes.
  const [note, setNote] = useState(null); // { type, text }

  // Reset everything whenever the modal is opened fresh.
  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setErrors({});
      setNote(null);
      setSubmitting(false);
    }
  }, [open]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    const shopErr = validateShopName(form.shopName);
    if (shopErr) next.shopName = shopErr;
    if (!isValidIndianMobile(form.mobile))
      next.mobile = 'Enter a valid Indian mobile number';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 6)
      next.password = 'Password must be at least 6 characters';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNote(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await submitAuth({
        shopName: form.shopName.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        email: form.email.trim() || undefined,
      });

      if (result.outcome === 'authenticated') {
        onClose();
        toast.success(`Welcome, ${result.user.name}`);
        navigate(result.user.role === ROLES.ADMIN ? '/admin' : '/shop', {
          replace: true,
        });
        return;
      }

      // Non-authenticated outcomes surface as an in-modal banner.
      const type =
        result.outcome === 'registered'
          ? 'success'
          : result.outcome === 'rejected'
          ? 'error'
          : 'info';
      setNote({ type, text: result.message });
    } catch (err) {
      // Wrong password / server validation.
      setNote({ type: 'error', text: err.message || 'Something went wrong' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} width={440} title="">
      <div className="auth-head">
        <h3>Sign in or create your account</h3>
        <p>Registered shops sign in; new shops register for approval.</p>
      </div>

      {note ? <div className={`auth-note ${note.type}`}>{note.text}</div> : null}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label>
            Shop Name <span style={{ color: 'var(--c-danger)' }}>*</span>
          </label>
          <input
            className="input"
            maxLength={30}
            placeholder="e.g. Sharma Hardware Store"
            value={form.shopName}
            onChange={set('shopName')}
            autoFocus
          />
          {errors.shopName ? <div className="field-error">{errors.shopName}</div> : null}
        </div>

        <div className="field">
          <label>
            Mobile Number <span style={{ color: 'var(--c-danger)' }}>*</span>
          </label>
          <input
            className="input"
            inputMode="tel"
            placeholder="+91 98765 43210"
            value={form.mobile}
            onChange={set('mobile')}
          />
          {errors.mobile ? <div className="field-error">{errors.mobile}</div> : null}
        </div>

        <div className="field">
          <label>
            Password <span style={{ color: 'var(--c-danger)' }}>*</span>
          </label>
          <input
            className="input"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={set('password')}
          />
          {errors.password ? <div className="field-error">{errors.password}</div> : null}
        </div>

        <div className="field">
          <label>Email (optional)</label>
          <input
            className="input"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
          />
          {errors.email ? <div className="field-error">{errors.email}</div> : null}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting}
        >
          {submitting ? 'Please wait…' : 'Continue'}
        </button>
      </form>

      <p className="auth-hint">
        New shops are activated after admin approval. Existing shops are signed
        in instantly.
      </p>
    </Modal>
  );
}
