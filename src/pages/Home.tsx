import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Coins, Share2, X, Send, Users, Bell, Check, Sparkles } from 'lucide-react';
import './Home.css';
import sresLogo from '../assets/SRES-logo.png';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { AiChatbot } from '../components/AiChatbot';

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [showShareModal, setShowShareModal] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [shareAmounts, setShareAmounts] = useState({}); // {userId: amount}
  const [sharingUserId, setSharingUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Toast states
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  const [shareErrors, setShareErrors] = useState({}); // {userId: boolean}

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      // ── Auth check commented out ──
      // if (!token) {
      //   navigate('/login');
      //   return;
      // }

      if (!token) return; // skip fetch silently if no token

      const response = await fetch('http://localhost:8000/api/v1/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } else if (response.status === 401) {
        handleLogout();
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };


  const [featuredAds, setFeaturedAds] = useState<any[]>([]);

  useEffect(() => {
    fetchUser();
    fetch('http://localhost:8000/api/v1/properties')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.properties) {
          const featured = data.properties.filter((p: any) => p.isFeatured || p.boostScore >= 20);
          setFeaturedAds(featured.length > 0 ? featured : data.properties.slice(0, 3));
        }
      })
      .catch(console.error);
  }, []);



  const fetchAllUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/v1/credits/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setAllUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  useEffect(() => {
    if (showShareModal) {
      fetchAllUsers();
    }
  }, [showShareModal]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleShareAmountChange = (userId, value) => {
    setShareAmounts(prev => ({
      ...prev,
      [userId]: value
    }));
  };

  const handleShareCredits = async (targetUserId) => {
    const amount = shareAmounts[targetUserId];
    if (!amount || amount <= 0) {
      setShareErrors(prev => ({ ...prev, [targetUserId]: true }));
      setToastSeverity('error');
      setToastMessage("Amount is required to share credits");
      setShowToast(true);
      return;
    }

    setShareErrors(prev => ({ ...prev, [targetUserId]: false }));
    if (amount > user.credits) {
      setToastSeverity('error');
      setToastMessage("Insufficient credits");
      setShowToast(true);
      return;
    }

    if (sharingUserId) return;
    setSharingUserId(targetUserId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/v1/credits/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          targetUserId,
          amount: parseInt(amount)
        })
      });

      const data = await response.json();
      if (data.success) {
        setToastSeverity('success');
        setToastMessage(data.message);
        setShowToast(true);
        // Reset amount for this user
        setShareAmounts(prev => ({ ...prev, [targetUserId]: '' }));
        // Refresh local user data to show new balance
        fetchUser();
      } else {
        setToastSeverity('error');
        setToastMessage(data.message);
        setShowToast(true);
      }
    } catch (error) {
      console.error('Error sharing credits:', error);
      setToastSeverity('error');
      setToastMessage("Failed to share credits");
      setShowToast(true);
    } finally {
      setSharingUserId(null);
    }
  };

  return (
    <div className="home-container">
      <Snackbar
        open={showToast}
        autoHideDuration={3000}
        onClose={() => setShowToast(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ zIndex: 9999 }}
      >
        <Alert
          severity={toastSeverity}
          variant="filled"
          sx={{
            borderRadius: '10px',
            fontWeight: 600,
            fontSize: '13px',
            background: toastSeverity === 'success' ? '#50b678' : '#ef4444'
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
      <nav className="navbar">
        <div className="nav-logo">
          <img src={sresLogo} alt="SRES Logo" />
          <span>Smart Real Estate</span>
        </div>
        <div className="nav-actions">
          <div className="credits-dropdown-container">
            <div className="credits-display">
              <Coins size={16} className="credits-icon" />
              <span className="credits-label">Credits:</span>
              <span className="credits-value">{user.credits || 0}</span>
            </div>

            <div className="credits-dropdown-menu">
              <div className="dropdown-header">
                <span className="dropdown-title">Credits Balance</span>
                <span className="dropdown-ratio">{user.credits || 0} / {user.totalCredits || 0}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${user.totalCredits > 0 ? (user.credits / user.totalCredits) * 100 : 0}%` }}></div>
              </div>



              <div className="costs-section">
                <span className="costs-title">Action Costs</span>
                <ul className="costs-list">
                  <li>
                    <span className="cost-name">Make a Call</span>
                    <span className="cost-value">-5</span>
                  </li>
                  <li>
                    <span className="cost-name">Add Property</span>
                    <span className="cost-value">-250</span>
                  </li>
                  <li>
                    <span className="cost-name">Post Ad</span>
                    <span className="cost-value">-25</span>
                  </li>
                </ul>
              </div>

              <div className="dropdown-footer">
                <button
                  className="share-credits-btn small-btn"
                  onClick={() => setShowShareModal(true)}
                >
                  <Share2 size={12} />
                  Share Credits
                </button>
              </div>
            </div>
          </div>
          <div className="nav-item-group">
            <span className="pricing-link" onClick={() => navigate('/properties')}>Properties</span>
            <span className="pricing-link" onClick={() => navigate('/ai-estimator')}>AI Estimator</span>
            <span className="pricing-link" onClick={() => navigate('/pricing')}>Pricing</span>
          </div>
          <span className="user-email">{user.email}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to the Future of Real Estate</h1>
          <p className="hero-subtitle">
            Manage your properties, connect with buyers, and track market trends all in one intuitive platform.
          </p>

          <div className="home-ai-search-container">
            <div className="home-ai-search-box">
              <Sparkles size={20} className="ai-search-icon" />
              <input 
                type="text" 
                placeholder="Ask AI: 'Find a 3-bed house in DHA under 5 Crore'" 
                className="home-ai-search-input"
              />
              <button className="home-ai-search-btn" onClick={() => navigate('/properties')}>
                <Search size={16} /> Search
              </button>
            </div>
            <div className="home-ai-search-tags">
              <span>Try:</span>
              <button onClick={() => navigate('/properties')}>"Villas in Bahria Town"</button>
              <button onClick={() => navigate('/properties')}>"Apartments for Rent"</button>
            </div>
          </div>

          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => navigate('/properties')}>
              <Search size={20} />
              Explore All
            </button>
            <button className="secondary-btn" onClick={() => navigate('/add-property')}>
              <Plus size={20} />
              Add Property
            </button>
            <button className="ai-btn" onClick={() => navigate('/ai-estimator')}>
              <Sparkles size={20} /> AI Estimator
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">1.2k+</span>
            <span className="stat-label">Properties Sold</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">500+</span>
            <span className="stat-label">Agents Online</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">25k+</span>
            <span className="stat-label">Happy Clients</span>
          </div>
        </div>
      </main>

      {/* ── FEATURED SPONSORED ADS SECTION ── */}
      {featuredAds.length > 0 && (
        <section className="home-featured-ads-section">
          <div className="home-ads-header">
            <div>
              <span className="home-ads-badge">📢 SPONSORED ADVERTISEMENTS</span>
              <h2>Featured Premium Properties</h2>
            </div>
            <button className="home-view-all-btn" onClick={() => navigate('/properties')}>
              View All Listings →
            </button>
          </div>

          <div className="home-ads-grid">
            {featuredAds.slice(0, 3).map((ad) => (
              <div key={ad.id} className="home-ad-card" onClick={() => navigate('/properties')}>
                <div className="home-ad-img-box">
                  <img
                    src={ad.images && ad.images.length > 0 ? ad.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80'}
                    alt={ad.title}
                  />
                  <span className="home-ad-tag">📢 FEATURED AD</span>
                </div>
                <div className="home-ad-body">
                  <span className="home-ad-price">{ad.currency || 'PKR'} {ad.price ? ad.price.toLocaleString() : 'N/A'}</span>
                  <h4 className="home-ad-title">{ad.title}</h4>
                  <p className="home-ad-loc">📍 {ad.location}, {ad.city}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Share Credits Modal */}
      {showShareModal && (
        <div className="modal-overlay">
          <div className="share-modal-wrapper">
            <button className="share-modal-close" onClick={() => setShowShareModal(false)}>×</button>
            <div className="share-modal">
              <div className="modal-header">
                <div className="header-title">
                  <Users size={20} strokeWidth={2.5} />
                  <h2>Share Credits</h2>
                </div>
                <div className="modal-search-container">
                  <Search size={16} color="#94a3b8" />
                  <input
                    type="text"
                    placeholder="Search by email..."
                    className="modal-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-body">
                <div className="user-list-container">
                  {allUsers.filter(u => u.email.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                    allUsers
                      .filter(u => u.email.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((targetUser) => (
                        <div key={targetUser.id} className="user-share-row">
                          <div className="user-info">
                            <span className="user-email-text">{targetUser.email}</span>
                          </div>
                          <div className="share-actions">
                            <input
                              type="number"
                              placeholder="0"
                              className={`share-input ${shareErrors[targetUser.id] ? 'input-error' : ''}`}
                              min="1"
                              onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                              value={shareAmounts[targetUser.id] || ''}
                              onChange={(e) => {
                                handleShareAmountChange(targetUser.id, e.target.value);
                                if (shareErrors[targetUser.id]) {
                                  setShareErrors(prev => ({ ...prev, [targetUser.id]: false }));
                                }
                              }}
                            />
                            <button
                              className={`send-credits-btn ${sharingUserId === targetUser.id ? 'loading' : ''}`}
                              onClick={() => !sharingUserId && handleShareCredits(targetUser.id)}
                            >
                              {sharingUserId === targetUser.id ? (
                                <>
                                  <span className="loader-mini"></span>
                                  Sharing...
                                </>
                              ) : (
                                <>
                                  <Send size={14} />
                                  Share
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="no-users">No other registered users found.</div>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <div className="current-balance">
                  <Coins size={16} color="#50b678" />
                  <span>Your Balance: <strong>{user.credits}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-circles">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
      </div>
      <AiChatbot />
    </div>
  );
};

export default Home;
