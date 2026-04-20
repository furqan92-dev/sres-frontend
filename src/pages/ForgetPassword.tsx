import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ForgetPassword.css';
import houseImg from '../assets/house.png';
import sresLogo from '../assets/SRES-logo.png';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const ForgetPassword = () => {
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleResetLink = async () => {
    setEmailTouched(true);
    if (!isValidEmail(email)) return;

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setToastSeverity('success');
        setToastMessage('Reset link sent to your email!');
        setShowToast(true);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Failed to send reset link');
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

  const showError = emailTouched && !isValidEmail(email);

  return (
    <div className="forget-container">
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

      <div className="forget-card">
        {/* Left Section: Form (Branded like Login but with Forget content) */}
        <div className="forget-form-section">
          <img src={sresLogo} alt="SRES Logo" className="sres-logo" />

          <div className="form-content">
            <h1 className="forget-title">Forget Password</h1>
            <p className="forget-subtitle">
              Enter the email address associated with your account.
            </p>

            <div className="forget-input-group">
              <label>Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setEmailTouched(true)}
                placeholder="Enter your email"
                className={showError ? 'input-error' : ''}
              />
              {showError && (
                <span className="error-message">Please enter a valid email</span>
              )}
            </div>

            <button
              className={`forget-submit-btn ${isLoading ? 'isLoading' : ''}`}
              onClick={handleResetLink}
              disabled={isLoading || !isValidEmail(email)}
            >
              {isLoading ? 'Sending...' : 'Email me a reset link!'}
            </button>

            <div className="back-to-login">
              Back to <Link to="/login" className="signin-link">Sign In</Link>
            </div>
          </div>
        </div>

        {/* Right Section: Graphic (Exact match with Login/Signup) */}
        <div className="forget-graphic-section">
          <div className="graphic-content">
            <h2 className="graphic-title" style={{fontSize: "33px"}}>Recover your access</h2>
            <p className="graphic-subtitle">
              Don't worry, it happens. Restore your account quickly and continue where you left off.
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

export default ForgetPassword;
