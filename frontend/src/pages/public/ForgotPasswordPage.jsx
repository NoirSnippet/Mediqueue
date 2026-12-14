import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, Phone, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import Alert from '../../components/common/Alert';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: Verify Identity, 2: Set New Password, 3: Completed
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [accountName, setAccountName] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');

    const errs = {};
    if (!email.trim()) {
      errs.email = 'Please enter your registered email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim()) {
      errs.phone = 'Please enter your registered mobile number.';
    } else if (phoneDigits.length < 7) {
      errs.phone = 'Please enter a valid registered phone number.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password/verify', {
        email: email.trim(),
        phone: phone.trim(),
      });
      if (res.data.success) {
        setResetToken(res.data.resetToken);
        setAccountName(res.data.accountName || '');
        setStep(2);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Verification failed. Please check your details.';
      setError(msg);
      if (msg.toLowerCase().includes('match')) {
        setFieldErrors({
          email: 'Verify your registered email',
          phone: 'Verify your registered phone number',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const errs = {};
    if (!newPassword) {
      errs.newPassword = 'New password is required.';
    } else if (newPassword.length < 6) {
      errs.newPassword = 'Password must be at least 6 characters long.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password/reset', {
        resetToken,
        newPassword,
      });
      if (res.data.success) {
        setStep(3);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to reset password. Please verify again.';
      setError(msg);
      if (err.response?.status === 401 || err.response?.status === 400) {
        setResetToken('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="container" style={{ maxWidth: '480px' }}>
        <div className="card auth-card">
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, var(--primary-600), var(--teal-600))',
                color: 'white',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '14px',
              }}
            >
              <KeyRound size={26} />
            </div>
            <h2 style={{ fontSize: '1.7rem', marginBottom: '6px' }}>
              {step === 1 && 'Forgot Password'}
              {step === 2 && 'Set New Password'}
              {step === 3 && 'Password Reset Complete'}
            </h2>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
              {step === 1 && 'Verify your registered email and mobile number to reset your password.'}
              {step === 2 && `Identity verified for ${accountName || email}. Choose a strong new password.`}
              {step === 3 && 'Your account credentials have been updated securely.'}
            </p>
          </div>

          {error && <Alert type="danger" message={error} onClose={() => setError('')} />}

          {step === 1 && (
            <form onSubmit={handleVerifySubmit} noValidate>
              <div className="form-group">
                <label className="form-label">
                  Registered Email Address <span className="required-star">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={18}
                    color={fieldErrors.email ? '#ef4444' : 'var(--slate-400)'}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="email"
                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                    placeholder="name@example.com"
                    style={{ paddingLeft: '38px' }}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    required
                  />
                </div>
                {fieldErrors.email && (
                  <div className="field-error-message">
                    <AlertCircle size={14} />
                    <span>{fieldErrors.email}</span>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">
                  Registered Phone Number <span className="required-star">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone
                    size={18}
                    color={fieldErrors.phone ? '#ef4444' : 'var(--slate-400)'}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="tel"
                    className={`form-control ${fieldErrors.phone ? 'is-invalid' : ''}`}
                    placeholder="e.g. 9876543210 or +91-9876543210"
                    style={{ paddingLeft: '38px' }}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    required
                  />
                </div>
                {fieldErrors.phone && (
                  <div className="field-error-message">
                    <AlertCircle size={14} />
                    <span>{fieldErrors.phone}</span>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading}>
                {loading ? 'Verifying Account...' : 'Verify Account & Continue'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleResetSubmit} noValidate>
              <div className="form-group">
                <label className="form-label">
                  New Password <span className="required-star">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={18}
                    color={fieldErrors.newPassword ? '#ef4444' : 'var(--slate-400)'}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control ${fieldErrors.newPassword ? 'is-invalid' : ''}`}
                    placeholder="Minimum 6 characters"
                    style={{ paddingLeft: '38px', paddingRight: '40px' }}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (fieldErrors.newPassword) setFieldErrors((prev) => ({ ...prev, newPassword: '' }));
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.newPassword && (
                  <div className="field-error-message">
                    <AlertCircle size={14} />
                    <span>{fieldErrors.newPassword}</span>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">
                  Confirm New Password <span className="required-star">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={18}
                    color={fieldErrors.confirmPassword ? '#ef4444' : 'var(--slate-400)'}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`form-control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Re-enter new password"
                    style={{ paddingLeft: '38px', paddingRight: '40px' }}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword && e.target.value === newPassword) {
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <div className="field-error-message">
                    <AlertCircle size={14} />
                    <span>{fieldErrors.confirmPassword}</span>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading || !resetToken}>
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '10px' }}
                onClick={() => {
                  setStep(1);
                  setError('');
                  setFieldErrors({});
                  setResetToken('');
                }}
              >
                Use Different Account
              </button>
            </form>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--teal-50)',
                  color: 'var(--teal-600)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <p style={{ color: 'var(--slate-600)', marginBottom: '22px', fontSize: '0.95rem' }}>
                Your password has been changed successfully. You can now sign in using your new credentials.
              </p>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                Go to Sign In
              </Link>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '22px', fontSize: '0.9rem' }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <ArrowLeft size={15} />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
