import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import './Signup.css';
import houseImg from '../assets/house.png';
import sresLogo from '../assets/SRES-logo.png';
import visibleEyeIcon from '../assets/visible-eye-icon.png';
import hiddenEyeIcon from '../assets/hidden-eye-icon.png';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const Signup = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // States
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  // UI States
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password Checks
  const checks = {
    length: password.length >= 8,
    number: /[0-9]/.test(password),
    uppercase: /[A-Z]/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };
  const isPasswordValid = checks.length && checks.number && checks.uppercase && checks.special;
  const doPasswordsMatch = password !== '' && confirmPassword !== '' && password === confirmPassword;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isBasicFormValid = isEmailValid && isPasswordValid && doPasswordsMatch && isEmailVerified;

  const handleVerify = async () => {
    if (!email || !isEmailValid) {
      setEmailTouched(true);
      return;
    }

    setIsVerifyingEmail(true);
    try {
      const resp = await fetch('http://localhost:8000/api/v1/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setToastSeverity('success');
        setToastMessage(data.message || 'OTP code sent to your email!');
        setShowToast(true);
        setShowOtpModal(true);
      } else {
        console.log('Verification Server Response:', data); // Debugging
        setToastSeverity('error');
        setToastMessage(data.message || 'Email verification failed. User might already exist.');
        setShowToast(true);
      }
    } catch (e) {
      console.error('Verification Error:', e);
      setToastSeverity('error');
      setToastMessage('Network error or server is unreachable');
      setShowToast(true);
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleOtpVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      setToastSeverity('error');
      setToastMessage('Please enter the complete 6-digit code');
      setShowToast(true);
      return;
    }

    setIsVerifyingEmail(true);
    try {
      const resp = await fetch('http://localhost:8000/api/v1/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setIsEmailVerified(true);
        setShowOtpModal(false);
        setToastSeverity('success');
        setToastMessage(data.message || 'Email verified successfully!');
        setShowToast(true);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Invalid OTP code');
        setShowToast(true);
      }
    } catch (e) {
      console.error('OTP verification error:', e);
      setToastSeverity('error');
      setToastMessage('OTP verification error');
      setShowToast(true);
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleSignUp = async () => {
    if (!isBasicFormValid) return;
    setIsSigningUp(true);
    try {
      /*
      let token = "";
      if (executeRecaptcha) {
        token = await executeRecaptcha("signup");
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
        setIsSigningUp(false);
        return;
      }
      */

      const resp = await fetch('http://localhost:8000/api/v1/auth/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirmPassword }),
      });
      if (resp.ok) {
        setToastSeverity('success');
        setToastMessage('Account created successfully!');
        setShowToast(true);
        setTimeout(() => navigate('/login'), 2000);
      } else {
        const data = await resp.json();
        console.log('Signup Server Response:', data); // Debugging
        setToastSeverity('error');
        setToastMessage(data.message || 'Signup request failed. Check your details.');
        setShowToast(true);
      }
    } catch (e) {
      console.error('Signup Error:', e);
      setToastSeverity('error');
      setToastMessage('An unexpected error occurred. Please try again.');
      setShowToast(true);
    } finally {
      setIsSigningUp(false);
    }
  };

  return (
    <div className="signup-container">
      <Snackbar
        open={showToast}
        autoHideDuration={3000}
        onClose={() => setShowToast(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ zIndex: 9999 }}
      >
        <Alert severity={toastSeverity} variant="filled" sx={{ borderRadius: '10px', fontWeight: 600, fontSize: '13px', background: toastSeverity === 'success' ? '#50b678' : '#ef4444' }}>
          {toastMessage}
        </Alert>
      </Snackbar>

      <div className="signup-card">
        <div className="signup-form-section">
          <img src={sresLogo} alt="SRES Logo" className="sres-logo" />
          <div className="form-content">
            <h1 className="form-title">Create a free account</h1>

            <div className="input-group">
              <label>Email:</label>
              <div className={`email-input-wrapper ${isEmailVerified ? 'input-verified' : ''} ${emailTouched && !isEmailValid ? 'input-error' : ''}`}>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setIsEmailVerified(false); }} onBlur={() => setEmailTouched(true)} placeholder="Enter your email" />
                <button 
                  type="button" 
                  className={`verify-btn ${isVerifyingEmail && !isEmailVerified ? 'isLoading' : ''}`} 
                  onClick={handleVerify} 
                  disabled={isVerifyingEmail || isEmailVerified}
                >
                  {isVerifyingEmail ? '...' : (isEmailVerified ? 'Verified' : 'Verify')}
                </button>
              </div>
              {emailTouched && !isEmailValid && (
                <div className="field-error">{email ? 'Please enter a valid email address' : 'Email is required'}</div>
              )}
            </div>

            <div className="input-group">
              <label>Password:</label>
              <div className={`password-input-wrapper ${passwordTouched && !isPasswordValid ? 'input-error' : ''}`}>
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => setPasswordTouched(true)} placeholder="Enter your password" />
                <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)}>
                  <img src={showPassword ? visibleEyeIcon : hiddenEyeIcon} alt="Eye" className="eye-icon-img" />
                </button>
              </div>
            </div>
            {passwordTouched && !isPasswordValid && (
              <div className="field-error">Password does not meet all requirements</div>
            )}

            {/* Checklist exactly like Reset Password */}
            <div className="password-checklist">
              <div className={`check-item ${checks.length ? 'met' : (password ? 'unmet' : '')}`}>
                <div className="status-icon"></div> 8 characters minimum
              </div>
              <div className={`check-item ${checks.number ? 'met' : (password ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One number
              </div>
              <div className={`check-item ${checks.uppercase ? 'met' : (password ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One uppercase letter
              </div>
              <div className={`check-item ${checks.special ? 'met' : (password ? 'unmet' : '')}`}>
                <div className="status-icon"></div> One special character !@#$%^&*
              </div>
            </div>

            <div className="input-group">
              <label>Confirm Password:</label>
              <div className={`password-input-wrapper ${confirmTouched && !doPasswordsMatch ? 'input-error' : ''}`}>
                <input type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} onBlur={() => setConfirmTouched(true)} placeholder="Confirm your password" />
                <button type="button" className="eye-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <img src={showConfirmPassword ? visibleEyeIcon : hiddenEyeIcon} alt="Eye" className="eye-icon-img" />
                </button>
              </div>
            </div>
            {confirmTouched && confirmPassword && !doPasswordsMatch && (
              <div className="field-error">Passwords do not match</div>
            )}

            <button 
              className={`signup-submit-btn ${isSigningUp ? 'isLoading' : ''}`} 
              disabled={!isBasicFormValid || isSigningUp} 
              onClick={handleSignUp}
            >
              {isSigningUp ? 'Signing Up...' : 'Sign Up'}
            </button>
            <div className="login-link-container">Already have an account? <Link to="/login" className="login-link">Sign In</Link></div>
          </div>
        </div>

        <div className="signup-graphic-section">
          <div className="graphic-content">
            <h2 className="graphic-title" style={{ fontSize: "33px" }}>Manage your property efficiently</h2>
            <p className="graphic-subtitle">The most advanced platform for buyers, sellers, and real estate professionals.</p>
          </div>
          <div className="illustration-wrapper">
            <img src={houseImg} alt="House" className="house-illustration" />
          </div>
        </div>
      </div>

      {showOtpModal && (
        <div className="otp-overlay">
          <div className="otp-modal-wrapper">
            <button className="otp-close-backdrop" onClick={() => setShowOtpModal(false)}>×</button>
            <div className="otp-modal">
              <h2 className="otp-title">Verify Email</h2>
              <p className="otp-subtitle">Enter the 6-digit code sent to {email || 'your email'}</p>
              <div className="otp-inputs">
                {otp.map((digit, idx) => (
                  <input key={idx} ref={(el) => { otpRefs.current[idx] = el; }} type="text" maxLength={1} value={digit} onChange={(e) => {
                    const newOtp = [...otp];
                    newOtp[idx] = e.target.value;
                    setOtp(newOtp);
                    if (e.target.value && idx < 5) otpRefs.current[idx + 1]?.focus();
                  }} onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
                      otpRefs.current[idx - 1]?.focus();
                    }
                  }} className="otp-input" />
                ))}
              </div>
              <p className="otp-resend">Didn't receive Code? <span>Resend OTP</span></p>
              <button 
                className={`otp-verify-btn ${isVerifyingEmail ? 'isLoading' : ''}`} 
                onClick={handleOtpVerify}
                disabled={isVerifyingEmail}
              >
                {isVerifyingEmail ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
