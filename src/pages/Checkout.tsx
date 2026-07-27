import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trash2, ShoppingCart, ShieldCheck, CreditCard, Lock, Check, ArrowLeft } from 'lucide-react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  console.log('🔵 CHECKOUT PAGE LOADED');
  console.log('📍 Location state:', location.state);

  // Try to get plan from location state first, then sessionStorage
  const planFromState = location.state?.plan;
  const planFromSession = sessionStorage.getItem('selectedPlan') ?
    JSON.parse(sessionStorage.getItem('selectedPlan')) : null;

  const plan = planFromState || planFromSession || {
    name: 'Standard',
    price: '4,000',
    description: 'Perfect plan for growing businesses.',
    features: [
      '4,000 Credits',
      'Add 16 Property Listings',
      'Make up to 800 Phone Calls',
      'Post 160 Advertisements',
      'Base Priority: Medium (Score: 20)'
    ]
  };

  console.log('✅ Final plan:', plan);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardName, setCardName] = useState('');
  const [cardEmail, setCardEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const handleGoBack = () => {
    navigate('/home');
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value;
    const sanitized = value.replace(/\D/g, "");

    if (sanitized.length > 4) return;

    let formatted = sanitized;
    if (sanitized.length > 2) {
      formatted = `${sanitized.slice(0, 2)}/${sanitized.slice(2)}`;
    }
    setExpiry(formatted);
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 16) {
      setCardNumber(value);
    }
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 4) {
      setCvv(value);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');

    if (!cardName || !cardEmail || !cardNumber || !expiry || !cvv) {
      setToastSeverity('error');
      setToastMessage('Please fill in all card details');
      setShowToast(true);
      return;
    }

    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
      setToastSeverity('error');
      setToastMessage('You need to login before subscribing.');
      setShowToast(true);
      setTimeout(() => navigate('/login'), 800);
      return;
    }

    setIsProcessing(true);

    try {
      console.log('Sending subscription request for:', plan.name);

      const response = await fetch('http://localhost:8000/api/v1/payment/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({
          planName: plan.name,
          amount: plan.price,
          billingCycle: plan.billingCycle,
          email: cardEmail,
          name: cardName
        })
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ Subscription successful:', data.subscriptionId);
        setIsProcessing(false);
        setToastSeverity('success');
        setToastMessage(`Success! You have subscribed to the ${plan.name} plan.`);
        setShowToast(true);
        // Refresh user from server so credits/plan update immediately in UI
        try {
          const token = localStorage.getItem('token');
          if (token) {
            const meRes = await fetch('http://localhost:8000/api/v1/auth/me', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (meRes.ok) {
              const meData = await meRes.json();
              if (meData.success && meData.user) {
                localStorage.setItem('user', JSON.stringify(meData.user));
              }
            }
          }
        } catch (err) {
          console.error('Failed to refresh user after subscription:', err);
        }

        setTimeout(() => {
          navigate('/home?payment=success');
        }, 1200);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Subscription failed');
        setShowToast(true);
      }
    } catch (err) {
      console.error('Payment error:', err);
      setToastSeverity('error');
      setToastMessage('Connection error. Please try again.');
      setShowToast(true);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="checkout-container">
      <button className="checkout-back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="checkout-content">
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

        <div className="order-summary">
          <h2 className="summary-title">
            <ShoppingCart size={24} /> Order Summary
          </h2>
          <div className="summary-card">
            <div className="summary-plan">
              <h3 className="plan-name-lg">{plan.name} Plan</h3>
              <p className="plan-desc-lg">{plan.description}</p>
            </div>

            <div className="plan-features-checkout">
              <h4 className="features-title">Includes:</h4>
              <ul className="features-list">
                {plan.features.map((feature, idx) => (
                  <li key={idx}>
                    <Check size={18} className="check-icon" strokeWidth={3} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="price-section">
              <span className="price-label">Total Amount:</span>
              <span className="price-amount">${plan.price}</span>
              <span className="price-period">/{plan.billingCycle === 'yearly' ? 'year' : 'month'}</span>
            </div>
          </div>
        </div>

        <div className="payment-form">
          <h2 className="form-title">
            <ShieldCheck size={24} /> Payment Details
          </h2>

          <div className="payment-card">

            <form onSubmit={handlePayment}>
              {/* Form Groups */}
              <div className="form-group">
                <label htmlFor="cardName" className="form-label">Cardholder Name</label>
                <input
                  type="text"
                  id="cardName"
                  className="form-input"
                  placeholder="John Doe"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cardEmail" className="form-label">Email</label>
                <input
                  type="email"
                  id="cardEmail"
                  className="form-input"
                  placeholder="john@example.com"
                  value={cardEmail}
                  onChange={(e) => setCardEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cardNumber" className="form-label">Card Number</label>
                <input
                  type="text"
                  id="cardNumber"
                  className="form-input"
                  placeholder="1234 5678 9012 3456"
                  maxLength="16"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="expiry" className="form-label">Expiry Date</label>
                  <input
                    type="text"
                    id="expiry"
                    className="form-input"
                    placeholder="MM/YY"
                    maxLength="5"
                    value={expiry}
                    onChange={handleExpiryChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="cvv" className="form-label">CVV</label>
                  <input
                    type="text"
                    id="cvv"
                    className="form-input"
                    placeholder="123"
                    maxLength="4"
                    value={cvv}
                    onChange={handleCvvChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="payment-button"
                disabled={isProcessing}
              >
                <CreditCard size={20} />
                {isProcessing ? 'Processing...' : `Subscribe - $${plan.price}/${plan.billingCycle === 'yearly' ? 'yr' : 'mo'}`}
              </button>
            </form>

            <div className="security-badges">
              <span className="badge"><Lock size={14} /> SSL Secured</span>
              <span className="badge"><Check size={14} /> 100% Refund Policy</span>
            </div>
            <p className="security-note">
              <Lock size={14} color="#10b981" /> Your payment information is secure and encrypted.
            </p>
          </div>
        </div>
      </div>
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>
    </div>
  );
};

export default Checkout;
