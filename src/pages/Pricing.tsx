import React from 'react';
import './Pricing.css';
import { Check, Star, Gem, Crown, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Pricing = () => {
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = React.useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const currentPlan = user.planName;

  const getButtonText = (planName: string) => {
    if (!currentPlan) return "Get Started";
    if (currentPlan === planName) return "Get Started";
    return "Upgrade";
  };

  const handleGetStarted = (plan: any) => {
    const token = localStorage.getItem('token');
    if (!token) {
      sessionStorage.setItem('selectedPlan', JSON.stringify({
        name: plan.name,
        price: isYearly ? plan.yearlyPrice : plan.monthlyPrice,
        billingCycle: isYearly ? 'yearly' : 'monthly',
        description: plan.description,
        features: plan.features
      }));
      navigate('/login');
      return;
    }

    // Remove the React icon element before converting to JSON to avoid circular structure errors
    const { icon, monthlyPrice, yearlyPrice, ...planRest } = plan;
    const planToStore = {
      ...planRest,
      price: isYearly ? yearlyPrice : monthlyPrice,
      billingCycle: isYearly ? 'yearly' : 'monthly'
    };
    sessionStorage.setItem('selectedPlan', JSON.stringify(planToStore));
    navigate('/checkout', { state: { plan: planToStore } });
  };

  const plans = [
    {
      name: 'Gold',
      monthlyPrice: '10',
      yearlyPrice: '96',
      description: 'Ideal for getting started with real estate.',
      features: [
        isYearly ? '4,000 Credits' : '2,000 Credits',
        isYearly ? '16 Property Listings' : '8 Property Listings',
        isYearly ? '800 Phone Calls' : '400 Phone Calls',
        isYearly ? '160 Advertisements' : '80 Advertisements',
        'Base Priority: Low (Score: 10)'
      ],
      icon: <Star className="plan-icon" />,
      color: '#50b678' // Brand green
    },
    {
      name: 'Diamond',
      monthlyPrice: '20',
      yearlyPrice: '192',
      description: 'Perfect for growing businesses.',
      features: [
        isYearly ? '8,000 Credits' : '4,000 Credits',
        isYearly ? '32 Property Listings' : '16 Property Listings',
        isYearly ? '1,600 Phone Calls' : '800 Phone Calls',
        isYearly ? '320 Advertisements' : '160 Advertisements',
        'Base Priority: Medium (Score: 20)'
      ],
      icon: <Gem className="plan-icon" />,
      color: '#50b678' // Brand green
    },
    {
      name: 'Platinum',
      monthlyPrice: '40',
      yearlyPrice: '384',
      description: 'Maximum exposure for top agencies.',
      features: [
        isYearly ? '16,000 Credits' : '8,000 Credits',
        isYearly ? '64 Property Listings' : '32 Property Listings',
        isYearly ? '3,200 Phone Calls' : '1,600 Phone Calls',
        isYearly ? '640 Advertisements' : '320 Advertisements',
        'Base Priority: High (Score: 30)'
      ],
      icon: <Crown className="plan-icon" />,
      color: '#50b678' // Brand green
    }
  ];

  return (
    <div className="pricing-container">
      <div className="bg-blur blur-1"></div>
      <div className="bg-blur blur-2"></div>

      <header className="pricing-header">
        <h1 className="pricing-title">Simple Transparent Pricing</h1>
        <p className="pricing-subtitle">Choose the perfect plan to elevate your real estate journey.</p>

        <div className="billing-pill-container">
          <div className="billing-pill">
            <button
              className={`pill-btn ${isYearly ? 'active' : ''}`}
              onClick={() => setIsYearly(true)}
            >
              Yearly <span className="save-badge">Save 20%</span>
            </button>
            <button
              className={`pill-btn ${!isYearly ? 'active' : ''}`}
              onClick={() => setIsYearly(false)}
            >
              Monthly
            </button>
          </div>
        </div>
      </header>

      <div className="plans-grid">
        {plans.map((plan, index) => (
          <div
            key={index}
            className={`plan-card ${currentPlan === plan.name ? 'featured' : ''}`}
            style={{ '--accent-color': plan.color } as React.CSSProperties}
          >
            {currentPlan === plan.name && (
              <div className="active-badge-wrapper">
                <div className="active-badge">Active Plan</div>
                <span className="renew-hint">✦ Renew Available anytime</span>
              </div>
            )}
            <div className="plan-header">
              <div className="icon-wrapper" style={{ backgroundColor: `${plan.color}20`, color: plan.color }}>
                {plan.icon}
              </div>
              <h2 className="plan-name">{plan.name}</h2>
              <p className="plan-desc">{plan.description}</p>
            </div>

            <div className="plan-price">
              <span className="currency">$</span>
              <span className="amount">{isYearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
              <span className="period">/{isYearly ? 'year' : 'month'}</span>
            </div>

            <ul className="plan-features">
              {plan.features.map((feature, fIndex) => (
                <li key={fIndex}>
                  <Check size={18} className="check-icon" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              className={`plan-button ${currentPlan === plan.name ? 'current' : ''}`}
              onClick={() => handleGetStarted(plan)}
            >
              {getButtonText(plan.name)}
            </button>
          </div>
        ))}
      </div>

      <div className="boost-info-card">
        <div className="boost-info-header">
          <Info size={24} className="info-icon" />
          <h3>Boost Your Listing Ranking</h3>
        </div>
        <p>Ranking is determined by your total score. You can boost your listing's ranking beyond its Base Score by spending extra credits. <strong>1 Credit = 1 Extra Ranking Score.</strong> Listings with higher scores appear higher in the search results!</p>
      </div>

      <div className="pricing-footer">
        <button className="back-link" onClick={() => navigate('/home')}>
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default Pricing;
