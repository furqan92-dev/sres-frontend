import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import './Login.css';
import houseImg from '../assets/house.png';
import sresLogo from '../assets/SRES-logo.png';
import visibleEyeIcon from '../assets/visible-eye-icon.png';
import hiddenEyeIcon from '../assets/hidden-eye-icon.png';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const handleLogin = async () => {
    if (!email || !password) {
      setToastSeverity('error');
      setToastMessage('Please fill in all fields');
      setShowToast(true);
      return;
    }

    if (password.length < 8) {
      setToastSeverity('error');
      setToastMessage('Password must be at least 8 characters long');
      setShowToast(true);
      return;
    }


    setIsLoading(true);
    try {
      /*
      let token = "";
      if (executeRecaptcha) {
        token = await executeRecaptcha("login");
      }

      const verifyResp = await fetch('http://localhost:8000/api/v1/auth/verify-recaptcha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const verifyData = await verifyResp.json();

      if (!verifyData.success) {
        setToastSeverity('error');
        setToastMessage(`ReCaptcha verification failed. Please try again.`);
        setShowToast(true);
        setIsLoading(false);
        return;
      }
      */

      const response = await fetch('http://localhost:8000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setToastSeverity('success');
        setToastMessage('Login Successful!');
        setShowToast(true);

        // Save token and user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // Redirect after a short delay to show success toast
        setTimeout(() => {
          navigate('/home', { replace: true });
        }, 1200);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Login failed');
        setShowToast(true);
      }
    } catch (error: any) {
      setToastSeverity('error');
      setToastMessage(`Request Error: ${error.message}`);
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:8000/api/v1/auth/google';
  };

  return (
    <div className="login-container">
      {/* Toast - MUI */}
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

      <div className="login-card">
        {/* Left Side: Form */}
        <div className="login-form-section">
          <img src={sresLogo} alt="SRES Logo" className="sres-logo" />

          <div className="form-content">
            <h1 className="form-title">Welcome back</h1>
            <p className="form-subtitle">Enter your credentials to access your account.</p>

            <button className="google-login-btn" onClick={handleGoogleLogin}>
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="google-icon" />
              Continue with Google
            </button>

            <div className="divider">
              <span>OR</span>
            </div>

            {/* Email */}
            <div className="input-group">
              <label>Email:</label>
              <div className="email-input-wrapper">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="input-group">
              <label>Password:</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <img
                    src={showPassword ? visibleEyeIcon : hiddenEyeIcon}
                    alt="Toggle View"
                    className="eye-icon-img"
                  />
                </button>
              </div>
            </div>

            <div className="forgot-password">
              <Link to="/forgot-password" summernote-id="forgot-link" className="forgot-link">Forget Password?</Link>
            </div>

            <button
              className={`login-submit-btn ${isLoading ? 'isLoading' : ''}`}
              disabled={isLoading || !email || !password}
              onClick={handleLogin}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="signup-link-container">
              Don't have an account yet? <Link to="/signup" className="signup-link">Sign Up</Link>
            </div>
          </div>
        </div>

        {/* Right Side: Welcome graphic */}
        <div className="login-graphic-section">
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

export default Login;
