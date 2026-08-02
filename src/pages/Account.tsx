import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Coins, ShieldCheck, Lock, Home, Eye, EyeOff,
  ChevronDown, MousePointer, Users, Phone, MessageSquare,
  Send, Mail, Plus, Search, ArrowUpRight, TrendingUp, CheckCircle, Share2,
  Flame, Star, Zap, BarChart3, X, Bell
} from 'lucide-react';
import './Home.css';
import './Account.css';
import sresLogo from '../assets/SRES-logo.png';

const Account = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<Record<string, unknown>>(() =>
    JSON.parse(localStorage.getItem('user') || '{}')
  );
  
  // Alerts Management states
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [emailRecs, setEmailRecs] = useState(() => localStorage.getItem('emailRecs') === 'true');
  const [emailFrequency, setEmailFrequency] = useState(() => localStorage.getItem('emailFrequency') || 'Auto');
  const [viewedProps, setViewedProps] = useState(() => localStorage.getItem('viewedProps') === 'true');
  const [viewedFrequency, setViewedFrequency] = useState(() => localStorage.getItem('viewedFrequency') || 'Weekly');

  // Sync Alert settings with localStorage
  useEffect(() => {
    localStorage.setItem('emailRecs', String(emailRecs));
  }, [emailRecs]);

  useEffect(() => {
    localStorage.setItem('emailFrequency', emailFrequency);
  }, [emailFrequency]);

  useEffect(() => {
    localStorage.setItem('viewedProps', String(viewedProps));
  }, [viewedProps]);

  useEffect(() => {
    localStorage.setItem('viewedFrequency', viewedFrequency);
  }, [viewedFrequency]);

  const [pwForm, setPwForm]       = useState({ old: '', newP: '', confirm: '' });
  const [profileLoading, setProfileLoading] = useState(true);
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw]       = useState({ old: false, newP: false, confirm: false });
  const [toast, setToast]         = useState<{ msg: string; type: 'success'|'error' } | null>(null);

  const showToast = (msg: string, type: 'success'|'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handlePasswordChange = async () => {
    if (!pwForm.old || !pwForm.newP || !pwForm.confirm) {
      return showToast('Please fill all password fields.', 'error');
    }
    if (pwForm.newP !== pwForm.confirm) {
      return showToast('New password and confirm password do not match.', 'error');
    }
    if (pwForm.newP.length < 8) {
      return showToast('New password must be at least 8 characters.', 'error');
    }
    setPwLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8000/api/v1/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldPassword: pwForm.old, newPassword: pwForm.newP, confirmPassword: pwForm.confirm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change password.');
      setPwForm({ old: '', newP: '', confirm: '' });
      showToast('Password changed successfully!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Something went wrong.', 'error');
    } finally {
      setPwLoading(false);
    }
  };
  const [activeAnalyticsTab, setActiveAnalyticsTab] = useState<string>('views');
  const [activeQuotaTab, setActiveQuotaTab] = useState<string>('listing');
  const [analyticsFilter, setAnalyticsFilter] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('30');
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const [myProperties, setMyProperties] = useState<any[]>([]);
  const [loadingProperties, setLoadingProperties] = useState<boolean>(true);
  const [serverAnalyticsData, setServerAnalyticsData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await fetch(`http://localhost:8000/api/v1/properties/my-analytics?range=${timeRange}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          setServerAnalyticsData(data.analytics);
        }
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      }
    };
    fetchAnalytics();
  }, [timeRange]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  useEffect(() => {
    const fetchAccountData = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setProfileLoading(false);
        setLoadingProperties(false);
        return;
      }

      try {
        const meResponse = await fetch('http://localhost:8000/api/v1/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (meResponse.status === 401) {
          handleLogout();
          return;
        }

        const meData = await meResponse.json();
        if (meResponse.ok && meData.success) {
          const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
          const mergedUser = {
            ...storedUser,
            ...meData.user,
            id: meData.user?.id ?? storedUser.id,
            email: meData.user?.email ?? storedUser.email,
            name: storedUser.name || meData.user?.name || meData.user?.email?.split('@')[0] || 'User',
            fullName: storedUser.fullName || storedUser.name || meData.user?.name || meData.user?.email?.split('@')[0] || 'User',
            phone: storedUser.phone || '+92 300 1234567',
            role: storedUser.role || 'Agent',
            planName: meData.user?.planName || storedUser.planName || 'Free',
            credits: meData.user?.credits ?? storedUser.credits ?? 0,
            totalCredits: meData.user?.totalCredits ?? storedUser.totalCredits ?? 0,
            adCredits: meData.user?.adCredits ?? storedUser.adCredits ?? 0,
            hotCredits: meData.user?.hotCredits ?? storedUser.hotCredits ?? 0,
            superHotCredits: meData.user?.superHotCredits ?? storedUser.superHotCredits ?? 0,
          };
          setUser(mergedUser);
          localStorage.setItem('user', JSON.stringify(mergedUser));

          const propertiesResponse = await fetch('http://localhost:8000/api/v1/properties');
          const propertiesData = await propertiesResponse.json();
          if (propertiesResponse.ok && propertiesData.success) {
            const accountProperties = (propertiesData.properties || []).filter((property: any) => {
              const sameUserId = property.userId === mergedUser.id || property.user?.id === mergedUser.id;
              return sameUserId;
            });
            setMyProperties(accountProperties);
          }
        }
      } catch (err) {
        console.error('Error fetching account data:', err);
      } finally {
        setLoadingProperties(false);
        setProfileLoading(false);
      }
    };

    fetchAccountData();
  }, [navigate]);

  const initials = String(user.name || user.fullName || user.email || 'U')
    .charAt(0)
    .toUpperCase();

  const activeCount = myProperties.length;
  const forSaleCount = myProperties.filter((property: any) => /sale|sell/i.test(String(property.purpose || ''))).length;
  const forRentCount = myProperties.filter((property: any) => /rent/i.test(String(property.purpose || ''))).length;
  const superHotCount = myProperties.filter((property: any) => (property.boostScore || 0) >= 30).length;
  const hotCount = myProperties.filter((property: any) => (property.boostScore || 0) >= 20 && (property.boostScore || 0) < 30).length;

  const getQuotaData = () => {
    switch (activeQuotaTab) {
      case 'listing': return { available: Math.max(0, 10 - activeCount), used: activeCount, total: 10, label: 'Listing Quota' };
      case 'refresh': return { available: (user.credits as number) ?? 0, used: 0, total: (user.credits as number) ?? 0, label: 'Refresh Credits' };
      case 'hot': return { available: (user.hotCredits as number) ?? 0, used: hotCount, total: ((user.hotCredits as number) ?? 0) + hotCount, label: 'Hot Credits' };
      case 'superhot': return { available: (user.superHotCredits as number) ?? 0, used: superHotCount, total: ((user.superHotCredits as number) ?? 0) + superHotCount, label: 'Super Hot Credits' };
      case 'ad': return { available: (user.adCredits as number) ?? 0, used: 0, total: (user.adCredits as number) ?? 0, label: 'Story Ad Credits' };
      default: return { available: 0, used: 0, total: 0, label: 'Quota' };
    }
  };

  const quota = getQuotaData();

  const getMultiplier = () => analyticsFilter === 'sale' ? 0.6 : analyticsFilter === 'rent' ? 0.4 : 1.0;

  const getValues = (key: string) => {
    if (serverAnalyticsData && serverAnalyticsData[key] && serverAnalyticsData[key].values) {
      return serverAnalyticsData[key].values.map((v: number) => Math.round(v * getMultiplier()));
    }
    return Array(12).fill(0);
  };

  const analyticsData: Record<string, { icon: React.ReactNode; label: string; values: number[]; color: string }> = {
    views:    { icon: <Eye size={15}/>,           label: 'Views',    values: getValues('views'), color: '#16a34a' },
    clicks:   { icon: <MousePointer size={15}/>,  label: 'Clicks',   values: getValues('clicks'),  color: '#16a34a' },
    leads:    { icon: <Users size={15}/>,         label: 'Leads',    values: getValues('leads'),  color: '#16a34a' },
    calls:    { icon: <Phone size={15}/>,         label: 'Calls',    values: getValues('calls'),   color: '#16a34a' },
    whatsapp: { icon: <MessageSquare size={15}/>, label: 'WhatsApp', values: getValues('whatsapp'),   color: '#16a34a' },
    sms:      { icon: <Send size={15}/>,          label: 'SMS',      values: getValues('sms'),   color: '#16a34a' },
    emails:   { icon: <Mail size={15}/>,          label: 'Emails',   values: getValues('emails'),   color: '#16a34a' },
  };

  const currentData = analyticsData[activeAnalyticsTab];
  const currentValues = currentData.values;
  const maxVal = Math.max(...currentValues, 1);
  const totalVal = currentValues[currentValues.length - 1];
  const prevVal = currentValues[currentValues.length - 2];
  const growth = prevVal > 0 ? (((totalVal - prevVal) / prevVal) * 100).toFixed(1) : '0.0';
  const isPositive = parseFloat(growth) >= 0;

  const weeks = ['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const xLabels = timeRange === '7' ? weeks.slice(-4) : timeRange === '90' ? months : weeks;
  const displayValues = timeRange === '7' ? currentValues.slice(-4) : currentValues;

  // Build smooth SVG path from data points
  const chartW = 760;
  const chartH = 200;
  const padX = 20;
  const padTop = 20;  // headroom so the line never clips at top
  const points = displayValues.map((v, i) => ({
    x: padX + (i / (displayValues.length - 1)) * (chartW - padX * 2),
    y: padTop + (chartH - padTop - 20) * (1 - v / maxVal)
  }));

  const buildPath = (pts: {x: number; y: number}[]) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const cp1x = (pts[i - 1].x + pts[i].x) / 2;
      d += ` C ${cp1x} ${pts[i-1].y}, ${cp1x} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
    }
    return d;
  };

  const linePath = buildPath(points);
  const areaPath = linePath + ` L ${points[points.length-1].x} ${chartH} L ${points[0].x} ${chartH} Z`;

  return (
    <div className="account-page">
      {/* ── Home-page header ── */}
      <nav className="navbar">
        <div className="nav-inner">
        <div
          className="nav-logo"
          role="button"
          tabIndex={0}
          onClick={() => navigate('/')}
          onKeyDown={(e: any) => e.key === 'Enter' && navigate('/')}
        >
          <img src={sresLogo} alt="SRES Logo" />
          <span>Smart Real Estate</span>
        </div>
        <div className="nav-right">
        <div className="nav-item-group">
          <span className="pricing-link" onClick={() => navigate('/properties')}>Properties</span>
          <span className="pricing-link" onClick={() => navigate('/ai-estimator')}>AI Estimator</span>
          <span className="pricing-link" onClick={() => navigate('/pricing')}>Pricing</span>
        </div>
        <div className="nav-actions">
          <div className="credits-dropdown-container">
            <div className="credits-display">
              <Coins size={16} className="credits-icon" />
              <span className="credits-label">Credits:</span>
              <span className="credits-value">{(user.credits as number) ?? 0}</span>
            </div>
            <div className="credits-dropdown-menu">
              <div className="dropdown-header">
                <span className="dropdown-title">Credits Balance</span>
                <span className="dropdown-ratio">{(user.credits as number) ?? 0} / {(user.totalCredits as number) ?? 0}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${(user.totalCredits as number) > 0 ? ((user.credits as number) / (user.totalCredits as number)) * 100 : 0}%` }}></div>
              </div>
              <div className="costs-section">
                <span className="costs-title">Action Costs</span>
                <ul className="costs-list">
                  <li><span className="cost-name">Make a Call</span><span className="cost-value">-5</span></li>
                  <li><span className="cost-name">Add Property</span><span className="cost-value">-250</span></li>
                  <li><span className="cost-name">Post Ad</span><span className="cost-value">-25</span></li>
                </ul>
              </div>
              <div className="dropdown-footer">
                <button className="share-credits-btn small-btn" onClick={() => navigate('/')}>
                  <Share2 size={12} /> Share Credits
                </button>
              </div>
            </div>
          </div>
          <div className="user-menu-container">
            <button type="button" className="user-menu-trigger">
              <span className="user-email">{user.email as string || 'Guest'}</span>
              <ChevronDown size={16} />
            </button>
            <div className="account-dropdown-menu">
              <button type="button" className="account-dropdown-item" onClick={() => navigate('/account')}>My Account</button>
              <button type="button" className="account-dropdown-item logout-item" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
        </div>  {/* end nav-right */}
        </div>
      </nav>

      <div className="account-navbar-spacer" />

      <div className="content-wrap">
        {/* ── Row 1: Listings + Quota ── */}
        <section className="acc-top-row">

          {/* Listings Overview */}
          <div className="acc-card acc-listings-card">
            <div className="acc-card-head">
              <div>
                <h2 className="acc-card-title">Listings Overview</h2>
                <p className="acc-card-sub">Your active portfolio at a glance</p>
              </div>
              <button className="acc-link-btn" onClick={() => navigate('/properties')}>
                View All <ArrowUpRight size={13} />
              </button>
            </div>

            <div className="acc-listing-hero-flex" onClick={() => navigate('/properties')} style={{ cursor: 'pointer' }}>
              {/* Circular Progress Gauge */}
              <div className="acc-gauge-wrap">
                <svg className="acc-gauge-svg" viewBox="0 0 100 100">
                  <circle className="acc-gauge-bg" cx="50" cy="50" r="40" />
                  <circle
                    className="acc-gauge-fill"
                    cx="50" cy="50" r="40"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - Math.min(activeCount, 10) / 10)}
                  />
                </svg>
                <div className="acc-gauge-text">
                  <strong className="acc-gauge-val">{activeCount}</strong>
                  <span className="acc-gauge-lbl">/10 Active</span>
                </div>
              </div>

              {/* Stats column */}
              <div className="acc-listing-stats-col">
                <div className="acc-listing-stat-row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="acc-mini-dot dot-sale" />
                    <span className="acc-stat-lbl">For Sale</span>
                  </div>
                  <strong className="acc-stat-val">{forSaleCount}</strong>
                </div>
                <div className="acc-listing-stat-row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="acc-mini-dot dot-rent" />
                    <span className="acc-stat-lbl">For Rent</span>
                  </div>
                  <strong className="acc-stat-val">{forRentCount}</strong>
                </div>
                <div className="acc-listing-stat-row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Flame size={13} className="acc-mini-icon icon-superhot" />
                    <span className="acc-stat-lbl">Super Hot</span>
                  </div>
                  <strong className="acc-stat-val">{superHotCount}</strong>
                </div>
                <div className="acc-listing-stat-row-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={13} className="acc-mini-icon icon-hot" />
                    <span className="acc-stat-lbl">Hot Listings</span>
                  </div>
                  <strong className="acc-stat-val">{hotCount}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Quota & Credits */}
          <div className="acc-card acc-quota-card">
            <div className="acc-card-head">
              <div>
                <h2 className="acc-card-title">Quota & Credits</h2>
                <p className="acc-card-sub">Monitor your limits and usage</p>
              </div>
              <span className="acc-plan-chip">Plan: {String(user.planName || 'Free')}</span>
            </div>

            <div className="acc-quota-tabs">
              {[
                { key: 'listing',  label: `Listing (${activeCount}/10)` },
                { key: 'refresh',  label: `Refresh (${(user.credits as number) ?? 0})` },
                { key: 'hot',      label: `Hot (${(user.hotCredits as number) ?? 0})` },
                { key: 'superhot', label: `Super Hot (${(user.superHotCredits as number) ?? 0})` },
                { key: 'ad',       label: `Story Ad (${(user.adCredits as number) ?? 0})` },
              ].map(t => (
                <button
                  key={t.key}
                  className={`acc-qtab ${activeQuotaTab === t.key ? 'active' : ''}`}
                  onClick={() => setActiveQuotaTab(t.key)}
                >{t.label}</button>
              ))}
            </div>

            <div className="acc-quota-stat-row">
              {[
                { lbl: 'Available', val: quota.available },
                { lbl: 'Used',      val: quota.used },
                { lbl: 'Total',     val: quota.total },
              ].map(s => (
                <div key={s.lbl} className="acc-qbox">
                  <span className="acc-qbox-lbl">{s.lbl}</span>
                  <strong className="acc-qbox-val">{String(s.val)}</strong>
                </div>
              ))}
            </div>

            <div className="acc-quota-bar-wrap">
              <div className="acc-quota-bar-info">
                <span>Usage Level</span>
                <span className="acc-quota-pct">{quota.total > 0 ? Math.round((quota.used / quota.total) * 100) : 0}%</span>
              </div>
              <div className="acc-quota-track">
                <div
                  className="acc-quota-fill"
                  style={{ width: `${quota.total > 0 ? (quota.used / quota.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── Row 2: Analytics / Graph ── */}
        <section className="acc-analytics-card acc-card">

          {/* Header */}
          <div className="acc-analytics-head">
            <div>
              <h2 className="acc-card-title">Performance Analytics</h2>
              <p className="acc-card-sub">Track how your listings engage visitors</p>
            </div>
            <div className="acc-analytics-controls">
              <div className="acc-toggle-group">
                {['all','sale','rent'].map(f => (
                  <button
                    key={f}
                    className={`acc-toggle-btn ${analyticsFilter === f ? 'active' : ''}`}
                    onClick={() => setAnalyticsFilter(f)}
                  >
                    {f === 'all' ? 'All' : f === 'sale' ? 'For Sale' : 'For Rent'}
                  </button>
                ))}
              </div>
              <select className="acc-select" value={timeRange} onChange={e => setTimeRange(e.target.value)}>
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
              </select>
            </div>
          </div>

          {/* Metric Tabs */}
          <div className="acc-metric-tabs">
            {Object.entries(analyticsData).map(([key, meta]) => (
              <button
                key={key}
                className={`acc-metric-tab ${activeAnalyticsTab === key ? 'active' : ''}`}
                style={{ '--tab-color': meta.color } as React.CSSProperties}
                onClick={() => setActiveAnalyticsTab(key)}
              >
                <span className="acc-metric-icon" style={{ color: meta.color }}>{meta.icon}</span>
                <span className="acc-metric-lbl">{meta.label}</span>
                <strong className="acc-metric-val">{meta.values[meta.values.length - 1]}</strong>
              </button>
            ))}
          </div>

          {/* Graph */}
          <div className="acc-graph-wrapper">
            {/* Growth badge — sits above the chart, inside the card, outside the clip area */}
            <div className="acc-graph-badge-row">
              <div className="acc-graph-badge" style={{ color: isPositive ? '#50b678' : '#ef4444' }}>
                <TrendingUp size={13} />
                <span>{isPositive ? '+' : ''}{growth}% vs prev</span>
              </div>
            </div>

            {/* Y-axis labels */}
            <div className="acc-yaxis">
              {[maxVal, Math.round(maxVal * 0.75), Math.round(maxVal * 0.5), Math.round(maxVal * 0.25), 0].map((v, i) => (
                <span key={i}>{v}</span>
              ))}
            </div>

            {/* SVG Chart */}
            <div className="acc-chart-area">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none" className="acc-svg">
                <defs>
                  <linearGradient id="acc-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={currentData.color} stopOpacity="0.35"/>
                    <stop offset="100%" stopColor={currentData.color} stopOpacity="0.0"/>
                  </linearGradient>
                  <filter id="acc-glow">
                    <feGaussianBlur stdDeviation="3" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                </defs>

                {/* Horizontal gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
                  <line key={i}
                    x1={padX} y1={chartH - pct * (chartH - 30) - 10}
                    x2={chartW - padX} y2={chartH - pct * (chartH - 30) - 10}
                    stroke="rgba(148,163,184,0.15)" strokeWidth="1" strokeDasharray="4,4"
                  />
                ))}

                {/* Area fill */}
                <path d={areaPath} fill="url(#acc-area-grad)" />

                {/* Glow line */}
                <path d={linePath} fill="none" stroke={currentData.color} strokeWidth="5" strokeOpacity="0.3" strokeLinecap="round" strokeLinejoin="round" filter="url(#acc-glow)" />

                {/* Main line */}
                <path d={linePath} fill="none" stroke={currentData.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Data points */}
                {points.map((pt, i) => (
                  <g key={i}>
                    <circle
                      cx={pt.x} cy={pt.y} r={hoveredBar === i ? 7 : 4}
                      fill={currentData.color} stroke="#ffffff" strokeWidth="2"
                      style={{ cursor: 'pointer', transition: 'r 0.2s' }}
                      onMouseEnter={() => setHoveredBar(i)}
                      onMouseLeave={() => setHoveredBar(null)}
                    />
                    {hoveredBar === i && (
                      <>
                        <rect
                          x={Math.min(Math.max(pt.x - 30, 0), chartW - 70)} y={pt.y - 34}
                          width="60" height="24" rx="6"
                          fill="#0f172a" opacity="0.9"
                        />
                        <text
                          x={Math.min(Math.max(pt.x, 30), chartW - 40)} y={pt.y - 18}
                          textAnchor="middle" fill="white" fontSize="11" fontWeight="700"
                        >
                          {displayValues[i]}
                        </text>
                      </>
                    )}
                  </g>
                ))}
              </svg>

              {/* X-axis labels */}
              <div className="acc-xaxis">
                {xLabels.map((l, i) => (
                  <span key={i}>{l}</span>
                ))}
              </div>
            </div>

            {/* Summary stat row */}
            <div className="acc-graph-summary">
              <div className="acc-graph-stat">
                <span>Total</span>
                <strong style={{ color: currentData.color }}>{currentValues.reduce((a, b) => a + b, 0)}</strong>
              </div>
              <div className="acc-graph-stat">
                <span>Peak</span>
                <strong style={{ color: currentData.color }}>{maxVal}</strong>
              </div>
              <div className="acc-graph-stat">
                <span>Average</span>
                <strong style={{ color: currentData.color }}>{Math.round(currentValues.reduce((a,b)=>a+b,0)/currentValues.length)}</strong>
              </div>
              <div className="acc-graph-stat">
                <span>Latest</span>
                <strong style={{ color: isPositive ? '#10b981' : '#ef4444' }}>
                  {isPositive ? '+' : ''}{growth}%
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* ── Row 3: Profile + Recent Listings ── */}
        <section className="acc-bottom-row">

          {/* Profile */}
          <div className="acc-card acc-profile-card">
            <div className="acc-card-head">
              <div>
                <h2 className="acc-card-title">Profile Settings</h2>
                <p className="acc-card-sub">Your account details</p>
              </div>
              <ShieldCheck size={20} className="acc-card-icon-green" />
            </div>
            <div className="acc-profile-rows">
              {profileLoading ? (
                <div className="acc-empty-state">
                  <span className="acc-spinner" />
                  <p>Syncing profile…</p>
                </div>
              ) : (
                <>
                  {[
                    { lbl: 'Name',    val: String(user.name || user.fullName || 'User') },
                    { lbl: 'Email',   val: String(user.email || 'email@example.com') },
                    { lbl: 'Phone',   val: String(user.phone || '+92 300 1234567') },
                    { lbl: 'Plan',    val: String(user.planName || 'Free Plan') },
                  ].map(row => (
                    <div key={row.lbl} className="acc-profile-row">
                      <span className="acc-profile-lbl">{row.lbl}</span>
                      <strong className="acc-profile-val">{row.val}</strong>
                    </div>
                  ))}
                  <div className="acc-profile-row">
                    <span className="acc-profile-lbl">Role</span>
                    <span className="acc-role-pill">{String(user.role || 'Agent')}</span>
                  </div>
                </>
              )}
            </div>

            {/* ── Inline Password Change ── */}
            <div className="acc-pw-section">
              <p className="acc-pw-title"><Lock size={13} /> Change Password</p>
              <div className="acc-pw-fields">
                {([
                  { key: 'old',     label: 'Current Password',  show: showPw.old },
                  { key: 'newP',    label: 'New Password',      show: showPw.newP },
                  { key: 'confirm', label: 'Confirm Password',  show: showPw.confirm },
                ] as { key: 'old'|'newP'|'confirm'; label: string; show: boolean }[]).map(f => (
                  <div key={f.key} className="acc-pw-field">
                    <label className="acc-pw-label">{f.label}</label>
                    <div className="acc-pw-input-wrap">
                      <input
                        type={f.show ? 'text' : 'password'}
                        className="acc-pw-input"
                        placeholder="••••••••"
                        value={pwForm[f.key]}
                        onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && handlePasswordChange()}
                      />
                      <button
                        className="acc-pw-eye"
                        type="button"
                        onClick={() => setShowPw(p => ({ ...p, [f.key]: !p[f.key] }))}
                      >
                        {f.show ? <EyeOff size={14}/> : <Eye size={14}/>}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className={`acc-pw-submit ${pwLoading ? 'loading' : ''}`}
                onClick={handlePasswordChange}
                disabled={pwLoading}
              >
                {pwLoading ? <span className="acc-spinner"/> : <Lock size={13}/>}
                {pwLoading ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </div>

          {/* Recent Listings */}
          <div className="acc-card acc-recent-card">
            <div className="acc-card-head">
              <div>
                <h2 className="acc-card-title">Recent Listings</h2>
                <p className="acc-card-sub">Your latest properties</p>
              </div>
              <button className="acc-link-btn" onClick={() => navigate('/properties')}>
                <BarChart3 size={13} /> View All
              </button>
            </div>
            {loadingProperties ? (
              <div className="acc-empty-state">
                <span className="acc-spinner" />
                <p>Loading listings...</p>
              </div>
            ) : myProperties.length > 0 ? (
              <div className="acc-recent-list" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {myProperties.slice(0, 3).map((prop: any) => (
                  <div key={prop.id} className="acc-listing-item" style={{ marginTop: 0 }}>
                    <div className="acc-listing-thumb">
                      {prop.images && prop.images[0] ? (
                        <img src={prop.images[0]} alt={prop.title} className="acc-listing-img" />
                      ) : (
                        <Home size={20} />
                      )}
                    </div>
                    <div className="acc-listing-meta">
                      <h4>{prop.title || 'Untitled Property'}</h4>
                      <p>{prop.location ? `${prop.location}, ${prop.city}` : prop.city}</p>
                      <div className="acc-listing-tags">
                        <span className="acc-tag-active">
                          <CheckCircle size={10} /> Active
                        </span>
                        <span className="acc-tag-price">
                          {prop.currency || 'PKR'} {prop.price ? prop.price.toLocaleString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <button className="acc-arrow-btn" onClick={() => navigate('/properties')}>
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="acc-empty-state">
                <div className="acc-empty-icon-wrap"><Home size={32} /></div>
                <p>No listings yet</p>
                <small>Post your first property to get started</small>
                <button className="acc-btn-primary acc-mt" onClick={() => navigate('/add-property')}>
                  <Plus size={14} /> Add Property
                </button>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default Account;
