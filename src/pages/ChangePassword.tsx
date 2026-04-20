import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './ChangePassword.css';
import houseImg from '../assets/house.png';
import sresLogo from '../assets/SRES-logo.png';
import visibleEyeIcon from '../assets/visible-eye-icon.png';
import hiddenEyeIcon from '../assets/hidden-eye-icon.png';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const ChangePassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [newPasswordTouched, setNewPasswordTouched] = useState(false);

  // URL Params for Reset Mode
  const [resetToken, setResetToken] = useState('');
  const [resetEmail, setResetEmail] = useState('');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const email = params.get('email');
    if (token && email) {
      setResetToken(token);
      setResetEmail(email);
    }
  }, [location]);

  // Validation
  const checks = {
    length: newPassword.length >= 8,
    number: /[0-9]/.test(newPassword),
    uppercase: /[A-Z]/.test(newPassword),
    special: /[!@#$%^&*]/.test(newPassword),
  };
  const isPasswordValid = checks.length && checks.number && checks.uppercase && checks.special;
  const doPasswordsMatch = newPassword !== '' && confirmPassword !== '' && newPassword === confirmPassword;

  const handleResetPassword = async () => {
    if (!isPasswordValid || !doPasswordsMatch) return;

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail,
          token: resetToken,
          newPassword,
          confirmPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setToastSeverity('success');
        setToastMessage(data.message || 'Password reset successfully!');
        setShowToast(true);
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Failed to reset password');
        setShowToast(true);
      }
    } catch (error: any) {
      setToastSeverity('error');
      setToastMessage(`Error: ${error.message}`);
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="change-container">
      <Snackbar
        open={showToast}
        autoHideDuration={3000}
        onClose={() => setShowToast(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShowToast(false)}
          severity={toastSeverity}
          variant="filled"
          sx={{
            borderRadius: '10px',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 600,
            fontSize: '13px',
            background: toastSeverity === 'success' ? '#50b678' : '#ef4444',
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>

      <div className="change-card">
        {/* Left Section: Form */}
        <div className="change-form-section">
          <img src={sresLogo} alt="SRES Logo" className="sres-logo" />

          <div className="form-content">
            <h1 className="change-title">Reset Password</h1>
            <p className="change-subtitle">Enter your new password to restore access.</p>

            {/* New Password */}
            <div className="input-group">
              <label>New Password:</label>
              <div className={`password-input-wrapper ${newPasswordTouched && newPassword && !isPasswordValid ? 'input-error' : ''}`}>
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  onBlur={() => setNewPasswordTouched(true)}
                  placeholder="Enter your new password"
                />
                <button type="button" className="eye-btn" onClick={() => setShowNewPassword(!showNewPassword)}>
                  <img src={showNewPassword ? visibleEyeIcon : hiddenEyeIcon} alt="Toggle" className="eye-icon-img" />
                </button>
              </div>
            </div>

            {/* Password Checklist */}
            <div className="password-checklist">
              <div className={`check-item ${checks.length ? 'met' : (newPassword ? 'unmet' : '')}`}>
                <div className="status-icon"></div> 8 characters minimum
              </div>
              <div className={`check-item ${checks.number ? 'met' : (newPassword ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One number
              </div>
              <div className={`check-item ${checks.uppercase ? 'met' : (newPassword ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One uppercase letter
              </div>
              <div className={`check-item ${checks.special ? 'met' : (newPassword ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One special character !@#$%^&*
              </div>
            </div>

            {/* Confirm Password */}
            <div className="input-group">
              <label>Confirm Password:</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                />
                <button type="button" className="eye-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <img src={showConfirmPassword ? visibleEyeIcon : hiddenEyeIcon} alt="Toggle" className="eye-icon-img" />
                </button>
              </div>
            </div>

            <button
              className={`change-submit-btn ${isLoading ? 'isLoading' : ''}`}
              disabled={!isPasswordValid || !doPasswordsMatch || isLoading}
              onClick={handleResetPassword}
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </div>

        {/* Right Section: Graphic */}
        <div className="change-graphic-section">
          <div className="graphic-content">
            <h2 className="graphic-title" style={{ fontSize: "33px" }}>Manage your property efficiently</h2>
            <p className="graphic-subtitle">
              The most advanced platform for buyers, sellers, and real estate professionals.
            </p>
          </div>
          <div className="illustration-wrapper">
            <img src={houseImg} alt="House Illustration" className="house-illustration" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
