import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import Alert from './Alert';

function PasswordInputField({ label, name, value, placeholder, error, show, onToggleShow, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label} <span className="required-star">*</span>
      </label>
      <div style={{ position: 'relative' }}>
        <Lock
          size={17}
          color={error ? '#ef4444' : 'var(--slate-400)'}
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type={show ? 'text' : 'password'}
          name={name}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          placeholder={placeholder}
          style={{ paddingLeft: '38px', paddingRight: '40px' }}
          value={value}
          onChange={onChange}
          required
        />
        <button
          type="button"
          className="password-toggle-btn"
          onClick={onToggleShow}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          tabIndex={-1}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && (
        <div className="field-error-message">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export default function ChangePasswordCard({ subtitle = 'Update your account password to keep your MediQueue portal secure.' }) {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [visibility, setVisibility] = useState({
    current: false,
    newPass: false,
    confirm: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'confirmPassword' && formData.newPassword && value === formData.newPassword) {
      setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.currentPassword) {
      errs.currentPassword = 'Please enter your current password.';
    }
    if (!formData.newPassword) {
      errs.newPassword = 'Please enter a new password.';
    } else if (formData.newPassword.length < 6) {
      errs.newPassword = 'New password must be at least 6 characters long.';
    } else if (formData.currentPassword && formData.newPassword === formData.currentPassword) {
      errs.newPassword = 'New password must be different from your current password.';
    }

    if (!formData.confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (formData.newPassword !== formData.confirmPassword) {
      errs.confirmPassword = 'New passwords do not match.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      if (res.data.success) {
        setSuccessMessage(res.data.message || 'Password updated successfully.');
        setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password.';
      setErrorMessage(msg);
      if (msg.toLowerCase().includes('current password')) {
        setFieldErrors({ currentPassword: 'Incorrect current password.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">
            <ShieldCheck size={20} color="var(--primary-600)" />
            Account Security &amp; Change Password
          </h3>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--slate-500)', marginBottom: '18px' }}>{subtitle}</p>

        {successMessage && <Alert type="success" message={successMessage} onClose={() => setSuccessMessage('')} />}
        {errorMessage && <Alert type="danger" message={errorMessage} onClose={() => setErrorMessage('')} />}

        <div className="register-form-grid" style={{ gap: '16px' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <PasswordInputField
              label="Current Password"
              name="currentPassword"
              placeholder="Enter your current password"
              value={formData.currentPassword}
              error={fieldErrors.currentPassword}
              show={visibility.current}
              onToggleShow={() => setVisibility((v) => ({ ...v, current: !v.current }))}
              onChange={handleChange}
            />
          </div>

          <PasswordInputField
            label="New Password"
            name="newPassword"
            placeholder="Minimum 6 characters"
            value={formData.newPassword}
            error={fieldErrors.newPassword}
            show={visibility.newPass}
            onToggleShow={() => setVisibility((v) => ({ ...v, newPass: !v.newPass }))}
            onChange={handleChange}
          />

          <PasswordInputField
            label="Confirm New Password"
            name="confirmPassword"
            placeholder="Re-enter new password"
            value={formData.confirmPassword}
            error={fieldErrors.confirmPassword}
            show={visibility.confirm}
            onToggleShow={() => setVisibility((v) => ({ ...v, confirm: !v.confirm }))}
            onChange={handleChange}
          />
        </div>

        <div className="dashboard-header-actions" style={{ marginTop: '14px' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Updating Password...' : 'Update Password'}
          </button>
        </div>
      </div>
    </form>
  );
}
