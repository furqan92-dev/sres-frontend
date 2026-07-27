import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Brain, MapPin, Home, Building2, Trees,
  Bed, TrendingUp, Zap, Lightbulb, ChevronDown,
  BarChart3, Sparkles, RefreshCw, DollarSign, Target, Landmark, CheckCircle, Award, Percent
} from 'lucide-react';
import sresLogo from '../assets/SRES-logo.png';
import './AiEstimator.css';

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Multan', 'Faisalabad'];

const PROPERTY_TYPES: Record<string, string[]> = {
  Home: ['House', 'Flat', 'Upper Portion', 'Lower Portion', 'Farm House', 'Room', 'Penthouse'],
  Plots: ['Residential Plot', 'Commercial Plot', 'Agricultural Land', 'Industrial Land', 'Plot File', 'Plot Form'],
  Commercial: ['Office', 'Shop', 'Warehouse', 'Factory', 'Building', 'Hotel / Guest House'],
};

const BEDROOM_OPTIONS = ['Studio', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '10+'];

interface EstimationResult {
  city: string;
  location: string;
  propertyType: string;
  areaSize: number;
  areaUnit: string;
  bedrooms: string | null;
  purpose: string;
  estimatedPrice: number;
  estimatedPriceFormatted: string;
  rangeLow: number;
  rangeHigh: number;
  rangeLowFormatted: string;
  rangeHighFormatted: string;
  monthlyRent: number | null;
  monthlyRentFormatted: string | null;
  confidence: string;
  confidencePct: number;
  areaMatch: string | null;
  basePricePerMarlaFormatted: string;
  insights: string[];
  disclaimer: string;
}

const AiEstimator = () => {
  const navigate = useNavigate();

  // Mode state: 'estimator' | 'matchmaker' | 'loan'
  const [toolMode, setToolMode] = useState<'estimator' | 'matchmaker' | 'loan'>('estimator');

  // Estimator state
  const [city, setCity] = useState('Lahore');
  const [location, setLocation] = useState('');
  const [activeTab, setActiveTab] = useState('Home');
  const [propertyType, setPropertyType] = useState('House');
  const [areaSize, setAreaSize] = useState('');
  const [areaUnit, setAreaUnit] = useState('Marla');
  const [bedrooms, setBedrooms] = useState('');
  const [purpose, setPurpose] = useState<'Sell' | 'Rent'>('Sell');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EstimationResult | null>(null);
  const [error, setError] = useState('');
  const [animateResult, setAnimateResult] = useState(false);

  // Matchmaker state
  const [matchCity, setMatchCity] = useState('Lahore');
  const [matchBudget, setMatchBudget] = useState('50000000');
  const [matchGoal, setMatchGoal] = useState('High Capital Growth');
  const [matchType, setMatchType] = useState('House');
  const [matchBedrooms, setMatchBedrooms] = useState('4');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResults, setMatchResults] = useState<any[]>([]);

  // Mortgage Calculator state
  const [loanPrice, setLoanPrice] = useState('35000000');
  const [loanDownPct, setLoanDownPct] = useState('20');
  const [loanYears, setLoanYears] = useState('20');
  const [loanRate, setLoanRate] = useState('13.5');
  const [loanIncome, setLoanIncome] = useState('400000');
  const [loanLoading, setLoanLoading] = useState(false);
  const [loanResult, setLoanResult] = useState<any>(null);

  const handleEstimate = async () => {
    if (!city || !areaSize) {
      setError('Please fill in at least City and Area Size to get an estimate.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    setAnimateResult(false);

    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/estimate-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city,
          location,
          propertyType,
          areaSize: parseFloat(areaSize),
          areaUnit,
          bedrooms: bedrooms || null,
          purpose,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.estimation);
        setTimeout(() => setAnimateResult(true), 50);
      } else {
        setError(data.message || 'Estimation failed. Please try again.');
      }
    } catch (err) {
      setError('Failed to connect to the estimation engine. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMatchmaker = async () => {
    setMatchLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/property-matchmaker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          maxBudget: parseFloat(matchBudget),
          city: matchCity,
          propertyType: matchType,
          minBedrooms: matchBedrooms,
          goal: matchGoal,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setMatchResults(data.matches);
      } else {
        setError(data.message || 'Matchmaker analysis failed.');
      }
    } catch (err) {
      setError('Failed to connect to AI Matchmaker service.');
    } finally {
      setMatchLoading(false);
    }
  };

  const handleCalculateLoan = async () => {
    setLoanLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/mortgage-calculator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyPrice: parseFloat(loanPrice),
          downPaymentPct: parseFloat(loanDownPct),
          loanTermYears: parseFloat(loanYears),
          interestRatePct: parseFloat(loanRate),
          monthlyIncome: parseFloat(loanIncome),
        }),
      });
      const data = await response.json();
      if (data.success) {
        setLoanResult(data.calculation);
      } else {
        setError(data.message || 'Loan calculation failed.');
      }
    } catch (err) {
      setError('Failed to connect to AI Loan Calculator engine.');
    } finally {
      setLoanLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setAnimateResult(false);
    setError('');
  };

  return (
    <div className="aie-container">
      {/* ── NAVBAR ── */}
      <nav className="aie-navbar">
        <div className="aie-nav-logo" onClick={() => navigate('/home')}>
          <img src={sresLogo} alt="SRES Logo" />
          <span>Smart Real Estate</span>
        </div>
        <div className="aie-nav-actions">
          <button className="aie-nav-back" onClick={() => navigate('/home')}>
            <ArrowLeft size={16} /> Dashboard
          </button>
          <button className="aie-nav-explore" onClick={() => navigate('/properties')}>
            Explore Listings
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <div className="aie-hero">
        <div className="aie-hero-badge">
          <Sparkles size={14} />
          AI Real Estate Intelligence Hub
        </div>
        <h1 className="aie-hero-title">
          Smart AI Property<br />
          <span className="aie-gradient-text">Tools & Analytics</span>
        </h1>
        <p className="aie-hero-sub">
          Instant Price Valuation, Buyer Matchmaker, and Islamic Home Finance Loan Calculator.
        </p>

        {/* TOOL MODE SWITCHER TABS */}
        <div className="aie-tool-switcher">
          <button
            type="button"
            className={`aie-switcher-btn ${toolMode === 'estimator' ? 'active' : ''}`}
            onClick={() => setToolMode('estimator')}
          >
            <Brain size={16} /> Price Estimator
          </button>
          <button
            type="button"
            className={`aie-switcher-btn ${toolMode === 'matchmaker' ? 'active' : ''}`}
            onClick={() => setToolMode('matchmaker')}
          >
            <Target size={16} /> AI Property Matchmaker
          </button>
          <button
            type="button"
            className={`aie-switcher-btn ${toolMode === 'loan' ? 'active' : ''}`}
            onClick={() => setToolMode('loan')}
          >
            <Landmark size={16} /> Loan & EMI Calculator
          </button>
        </div>
      </div>

      <div className="aie-layout">
        {/* ── 1. ESTIMATOR MODE ── */}
        {toolMode === 'estimator' && (
          <>
            {/* ── FORM PANEL ── */}
            <div className="aie-form-panel">
              <div className="aie-form-header">
                <Brain size={22} className="aie-form-header-icon" />
                <span>Enter Property Details</span>
              </div>

              {/* Purpose toggle */}
              <div className="aie-field-group">
                <label className="aie-label">Purpose</label>
                <div className="aie-purpose-row">
                  <button
                    type="button"
                    className={`aie-purpose-btn ${purpose === 'Sell' ? 'active' : ''}`}
                    onClick={() => setPurpose('Sell')}
                  >
                    <DollarSign size={14} /> For Sale
                  </button>
                  <button
                    type="button"
                    className={`aie-purpose-btn ${purpose === 'Rent' ? 'active' : ''}`}
                    onClick={() => setPurpose('Rent')}
                  >
                    <Home size={14} /> For Rent
                  </button>
                </div>
              </div>

              {/* City */}
              <div className="aie-field-group">
                <label className="aie-label"><MapPin size={14} /> City</label>
                <div className="aie-select-wrapper">
                  <select className="aie-select" value={city} onChange={(e) => setCity(e.target.value)}>
                    {CITIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={15} className="aie-chevron" />
                </div>
              </div>

              {/* Location */}
              <div className="aie-field-group">
                <label className="aie-label"><MapPin size={14} /> Area / Location</label>
                <input
                  className="aie-input"
                  placeholder="e.g. DHA Phase 6, Gulberg, Bahria Town"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <p className="aie-hint">Specific area gives a higher confidence estimate</p>
              </div>

              {/* Category Tabs */}
              <div className="aie-field-group">
                <label className="aie-label">Property Category</label>
                <div className="aie-tab-row">
                  {Object.keys(PROPERTY_TYPES).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`aie-tab ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => { setActiveTab(tab); setPropertyType(PROPERTY_TYPES[tab][0]); }}
                    >
                      {tab === 'Home' && <Home size={13} />}
                      {tab === 'Plots' && <Trees size={13} />}
                      {tab === 'Commercial' && <Building2 size={13} />}
                      {tab}
                    </button>
                  ))}
                </div>
                <div className="aie-pills">
                  {PROPERTY_TYPES[activeTab].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`aie-pill ${propertyType === t ? 'active' : ''}`}
                      onClick={() => setPropertyType(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Area Size */}
              <div className="aie-field-group">
                <label className="aie-label">Area Size</label>
                <div className="aie-input-row">
                  <input
                    type="number"
                    className="aie-input aie-input-grow"
                    placeholder="Enter size"
                    value={areaSize}
                    onChange={(e) => setAreaSize(e.target.value)}
                  />
                  <div className="aie-select-wrapper aie-select-sm">
                    <select className="aie-select" value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)}>
                      <option>Marla</option>
                      <option>Kanal</option>
                      <option>Sq. Ft.</option>
                      <option>Sq. Yd.</option>
                    </select>
                    <ChevronDown size={14} className="aie-chevron" />
                  </div>
                </div>
              </div>

              {/* Bedrooms */}
              {activeTab === 'Home' && (
                <div className="aie-field-group">
                  <label className="aie-label"><Bed size={14} /> Bedrooms (optional)</label>
                  <div className="aie-bedroom-pills">
                    {BEDROOM_OPTIONS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`aie-bed-pill ${bedrooms === b ? 'active' : ''}`}
                        onClick={() => setBedrooms(bedrooms === b ? '' : b)}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && <p className="aie-error">{error}</p>}

              <button
                type="button"
                className="aie-submit-btn"
                disabled={loading}
                onClick={handleEstimate}
              >
                {loading ? (
                  <><span className="aie-spinner" /> Analyzing Market Data...</>
                ) : (
                  <><Zap size={17} /> Estimate Property Price</>
                )}
              </button>
            </div>

            {/* ── RESULT PANEL ── */}
            <div className={`aie-result-panel ${animateResult ? 'visible' : ''}`}>
              {!result && !loading && (
                <div className="aie-result-empty">
                  <div className="aie-brain-animation">
                    <Brain size={64} className="aie-brain-icon" />
                    <div className="aie-brain-ring" />
                    <div className="aie-brain-ring aie-ring-2" />
                  </div>
                  <h3>Ready to Analyze</h3>
                  <p>Fill in the property details on the left and get an AI-powered price estimate instantly.</p>
                </div>
              )}

              {loading && (
                <div className="aie-result-loading">
                  <div className="aie-pulse-grid">
                    {[...Array(9)].map((_, i) => (
                      <div key={i} className="aie-pulse-dot" style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                  <p>Processing market data...</p>
                  <p className="aie-loading-sub">Analyzing {city} real estate trends</p>
                </div>
              )}

              {result && (
                <div className="aie-result-content">
                  <div className="aie-estimate-card">
                    <div className="aie-estimate-label">
                      <Sparkles size={16} /> AI Estimated {result.purpose === 'Rent' ? 'Rental Value' : 'Market Value'}
                    </div>
                    <div className="aie-estimate-price">{result.estimatedPriceFormatted}</div>
                    {result.monthlyRentFormatted && (
                      <div className="aie-rental-sub">
                        Monthly Rent Estimate: <strong>{result.monthlyRentFormatted}</strong>/month
                      </div>
                    )}
                    <div className="aie-price-range-row">
                      <span className="aie-range-low">{result.rangeLowFormatted}</span>
                      <div className="aie-range-track">
                        <div className="aie-range-fill" />
                        <div className="aie-range-dot" />
                      </div>
                      <span className="aie-range-high">{result.rangeHighFormatted}</span>
                    </div>
                    <p className="aie-range-label">Price Range (±20% market variance)</p>
                  </div>

                  <div className="aie-confidence-card">
                    <div className="aie-confidence-header">
                      <span>Estimation Confidence</span>
                      <span className={`aie-confidence-badge ${result.confidence.toLowerCase()}`}>
                        {result.confidence}
                      </span>
                    </div>
                    <div className="aie-confidence-track">
                      <div
                        className="aie-confidence-fill"
                        style={{ width: animateResult ? `${result.confidencePct}%` : '0%' }}
                      />
                    </div>
                    <div className="aie-confidence-footer">
                      <span>{result.areaMatch ? `Matched: ${result.areaMatch}` : 'City-level estimate'}</span>
                      <span>{result.confidencePct}%</span>
                    </div>
                  </div>

                  <div className="aie-summary-grid">
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">City</span>
                      <span className="aie-summary-val">{result.city}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Type</span>
                      <span className="aie-summary-val">{result.propertyType}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Area</span>
                      <span className="aie-summary-val">{result.areaSize} {result.areaUnit}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Price/Marla</span>
                      <span className="aie-summary-val">{result.basePricePerMarlaFormatted}</span>
                    </div>
                  </div>

                  <div className="aie-insights-card">
                    <div className="aie-insights-header">
                      <BarChart3 size={17} className="aie-insights-icon" />
                      Market Insights
                    </div>
                    <ul className="aie-insights-list">
                      {result.insights.map((insight, i) => (
                        <li key={i} className="aie-insight-item" style={{ animationDelay: `${i * 0.1 + 0.3}s` }}>
                          <Lightbulb size={14} className="aie-insight-icon" />
                          {insight}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="aie-disclaimer">{result.disclaimer}</p>

                  <button className="aie-reset-btn" onClick={resetForm}>
                    <RefreshCw size={15} /> Estimate Another Property
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── 2. AI MATCHMAKER MODE ── */}
        {toolMode === 'matchmaker' && (
          <>
            <div className="aie-form-panel">
              <div className="aie-form-header">
                <Target size={22} className="aie-form-header-icon" />
                <span>Set Buyer Preferences</span>
              </div>

              <div className="aie-field-group">
                <label className="aie-label"><MapPin size={14} /> Preferred City</label>
                <div className="aie-select-wrapper">
                  <select className="aie-select" value={matchCity} onChange={(e) => setMatchCity(e.target.value)}>
                    {CITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={15} className="aie-chevron" />
                </div>
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Max Target Budget (PKR)</label>
                <input
                  type="number"
                  className="aie-input"
                  value={matchBudget}
                  onChange={(e) => setMatchBudget(e.target.value)}
                  placeholder="e.g. 50000000"
                />
              </div>

              <div className="aie-field-group">
                <label className="aie-label"><Award size={14} /> Primary Investment Goal</label>
                <div className="aie-select-wrapper">
                  <select className="aie-select" value={matchGoal} onChange={(e) => setMatchGoal(e.target.value)}>
                    <option>High Capital Growth</option>
                    <option>High Rental Income</option>
                    <option>Peaceful Family Living</option>
                  </select>
                  <ChevronDown size={15} className="aie-chevron" />
                </div>
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Property Type</label>
                <div className="aie-select-wrapper">
                  <select className="aie-select" value={matchType} onChange={(e) => setMatchType(e.target.value)}>
                    <option>House</option>
                    <option>Flat</option>
                    <option>Penthouse</option>
                    <option>Office</option>
                  </select>
                  <ChevronDown size={15} className="aie-chevron" />
                </div>
              </div>

              <div className="aie-field-group">
                <label className="aie-label"><Bed size={14} /> Min Bedrooms Required</label>
                <input
                  type="number"
                  className="aie-input"
                  value={matchBedrooms}
                  onChange={(e) => setMatchBedrooms(e.target.value)}
                  placeholder="e.g. 3"
                />
              </div>

              <button
                type="button"
                className="aie-submit-btn"
                disabled={matchLoading}
                onClick={handleMatchmaker}
              >
                {matchLoading ? <span className="aie-spinner" /> : <><Target size={17} /> Find Best AI Matches</>}
              </button>
            </div>

            {/* MATCH RESULTS PANEL */}
            <div className="aie-result-panel visible">
              {matchResults.length === 0 && !matchLoading && (
                <div className="aie-result-empty">
                  <Target size={48} style={{ color: '#50b678', marginBottom: 12 }} />
                  <h3>Find Your Dream Property</h3>
                  <p>Specify your budget and goals on the left to get customized AI buyer recommendations.</p>
                </div>
              )}

              {matchResults.length > 0 && (
                <div className="aie-match-list">
                  <h3 className="aie-match-title">🎯 Top AI Recommended Matches</h3>
                  {matchResults.map((m, idx) => (
                    <div key={idx} className="aie-match-card">
                      <div className="aie-match-badge-row">
                        <span className="aie-match-score">{m.matchPercentage}% Match</span>
                        <span className="aie-match-price">{m.priceFormatted}</span>
                      </div>
                      <h4>{m.title}</h4>
                      <p className="aie-match-sub"><MapPin size={12} /> {m.location}, {m.city} • {m.propertyType}</p>
                      
                      <div className="aie-match-pros">
                        {m.pros.map((pro: string, i: number) => (
                          <span key={i} className="aie-pro-pill"><CheckCircle size={12} /> {pro}</span>
                        ))}
                      </div>

                      <p className="aie-match-verdict"><Lightbulb size={13} /> {m.aiVerdict}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── 3. AI MORTGAGE & LOAN CALCULATOR MODE ── */}
        {toolMode === 'loan' && (
          <>
            <div className="aie-form-panel">
              <div className="aie-form-header">
                <Landmark size={22} className="aie-form-header-icon" />
                <span>Mortgage & EMI Parameters</span>
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Property Price (PKR)</label>
                <input
                  type="number"
                  className="aie-input"
                  value={loanPrice}
                  onChange={(e) => setLoanPrice(e.target.value)}
                />
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Down Payment (%)</label>
                <input
                  type="number"
                  className="aie-input"
                  value={loanDownPct}
                  onChange={(e) => setLoanDownPct(e.target.value)}
                />
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Loan Duration (Years)</label>
                <input
                  type="number"
                  className="aie-input"
                  value={loanYears}
                  onChange={(e) => setLoanYears(e.target.value)}
                />
              </div>

              <div className="aie-field-group">
                <label className="aie-label"><Percent size={14} /> Interest Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  className="aie-input"
                  value={loanRate}
                  onChange={(e) => setLoanRate(e.target.value)}
                />
                <p className="aie-hint">Pakistani Islamic Bank benchmark ~12.5% - 13.8%</p>
              </div>

              <div className="aie-field-group">
                <label className="aie-label">Monthly Gross Income (PKR)</label>
                <input
                  type="number"
                  className="aie-input"
                  value={loanIncome}
                  onChange={(e) => setLoanIncome(e.target.value)}
                  placeholder="e.g. 400000"
                />
              </div>

              <button
                type="button"
                className="aie-submit-btn"
                disabled={loanLoading}
                onClick={handleCalculateLoan}
              >
                {loanLoading ? <span className="aie-spinner" /> : <><Landmark size={17} /> Calculate Monthly EMI</>}
              </button>
            </div>

            {/* LOAN RESULT PANEL */}
            <div className="aie-result-panel visible">
              {!loanResult && !loanLoading && (
                <div className="aie-result-empty">
                  <Landmark size={48} style={{ color: '#10b981', marginBottom: 12 }} />
                  <h3>Calculate Monthly Installments</h3>
                  <p>Enter property price and financing parameters on the left to view loan breakdown.</p>
                </div>
              )}

              {loanResult && (
                <div className="aie-result-content">
                  <div className="aie-estimate-card">
                    <div className="aie-estimate-label">
                      <Sparkles size={16} /> Estimated Monthly EMI
                    </div>
                    <div className="aie-estimate-price">{loanResult.monthlyEmiFormatted} / mo</div>
                    <p className="aie-range-label">Loan Term: {loanResult.loanTermYears} Years @ {loanResult.interestRatePct}% p.a.</p>
                  </div>

                  {loanResult.affordabilityStatus && (
                    <div className="aie-confidence-card">
                      <div className="aie-confidence-header">
                        <span>Affordability Index</span>
                        <span className="aie-confidence-badge high">
                          {loanResult.affordabilityStatus}
                        </span>
                      </div>
                      {loanResult.debtToIncomeRatio && (
                        <p style={{ margin: '8px 0 0', fontSize: 13, color: '#475569' }}>
                          Debt-to-Income Ratio: <strong>{loanResult.debtToIncomeRatio}%</strong>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="aie-summary-grid">
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Down Payment</span>
                      <span className="aie-summary-val">{loanResult.downPaymentAmountFormatted}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Net Loan Amount</span>
                      <span className="aie-summary-val">{loanResult.loanAmountFormatted}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Total Interest</span>
                      <span className="aie-summary-val">{loanResult.totalInterestFormatted}</span>
                    </div>
                    <div className="aie-summary-item">
                      <span className="aie-summary-key">Total Payment</span>
                      <span className="aie-summary-val">{loanResult.totalPaymentFormatted}</span>
                    </div>
                  </div>

                  <div className="aie-insights-card">
                    <div className="aie-insights-header">
                      <Landmark size={17} className="aie-insights-icon" />
                      Pakistani Banking Rate Benchmarks
                    </div>
                    <ul className="aie-insights-list">
                      {loanResult.bankComparison.map((b: any, i: number) => (
                        <li key={i} className="aie-insight-item">
                          <CheckCircle size={14} className="aie-insight-icon" />
                          <strong>{b.bank}</strong> ({b.rate}): ~{b.estimatedEmi}/month
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AiEstimator;

