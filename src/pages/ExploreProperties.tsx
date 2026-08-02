import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Bed, Bath, ArrowLeft,
  Tag, Building2, Trees, Home, Phone, Info,
  Brain, TrendingUp, Lightbulb, Scale, CheckCircle2, Zap, Trophy, X, Sparkles, HelpCircle
} from 'lucide-react';
import sresLogo from '../assets/SRES-logo.png';
import './ExploreProperties.css';
import { AiChatbot } from '../components/AiChatbot';

interface Property {
  id: number;
  purpose: string;
  category: string;
  propertyType: string;
  city: string;
  location: string;
  areaSize: number;
  areaUnit: string;
  price: number;
  currency: string;
  installment: boolean;
  readyForPossession: boolean;
  bedrooms?: string;
  bathrooms?: string;
  amenities: string[];
  title: string;
  description: string;
  images: string[];
  mobile: string;
  landline?: string;
  boostScore?: number;
  isFeatured?: boolean;
}

const CITIES = ['All Cities', 'Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Multan', 'Faisalabad'];
const CATEGORIES = ['All Categories', 'Home', 'Plots', 'Commercial'];

const ExploreProperties = () => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // AI Analysis state
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [analyzedProperty, setAnalyzedProperty] = useState<Property | null>(null);

  // Per-card AI price estimates and analysis
  const [propertyEstimates, setPropertyEstimates] = useState<Record<number, any>>({});
  const [propertyAnalyses, setPropertyAnalyses] = useState<Record<number, any>>({});
  const [estimatingIds, setEstimatingIds] = useState<number[]>([]);
  const [activeInfoCard, setActiveInfoCard] = useState<number | null>(null);

  // AI Property Comparison state
  const [selectedForCompare, setSelectedForCompare] = useState<Property[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareResult, setCompareResult] = useState<any>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedPurpose, setSelectedPurpose] = useState<'All' | 'Sell' | 'Rent'>('All');

  // User + boost state
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [boostingId, setBoostingId] = useState<number | null>(null);
  const [featuringId, setFeaturingId] = useState<number | null>(null);
  const [boostToast, setBoostToast] = useState('');

  // Call reveal state — tracks which property IDs have been revealed
  const [revealedCalls, setRevealedCalls] = useState<Record<number, string>>({});  // {propertyId: phoneNumber}
  const [callingId, setCallingId] = useState<number | null>(null);

  // Load properties
  const fetchProperties = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/v1/properties');
      const data = await response.json();
      if (data.success) {
        setProperties(data.properties);
      } else {
        setError('Failed to fetch properties');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const handleFeatureAd = async (propertyId: number) => {
    const token = localStorage.getItem('token');
    setFeaturingId(propertyId);
    try {
      const res = await fetch('http://localhost:8000/api/v1/properties/feature-ad', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ propertyId }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.newCredits !== undefined) {
          const updatedUser = { ...user, credits: data.newCredits };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        setProperties(prev => prev.map(p =>
          p.id === propertyId ? { ...p, isFeatured: true, boostScore: data.boostScore } : p
        ));
        setBoostToast(`📢 Promoted as Featured Advertisement! (25 credits used)`);
      } else {
        setBoostToast(data.message || 'Ad promotion failed.');
      }
    } catch {
      setBoostToast('Connection error. Try again.');
    } finally {
      setFeaturingId(null);
      setTimeout(() => setBoostToast(''), 3000);
    }
  };

  const handleBoost = async (propertyId: number, boostAmount: number = 10) => {
    const token = localStorage.getItem('token');
    setBoostingId(propertyId);
    try {
      const res = await fetch('http://localhost:8000/api/v1/properties/boost', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ propertyId, boostAmount }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.newCredits !== undefined) {
          const updatedUser = { ...user, credits: data.newCredits };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        setProperties(prev => prev.map(p =>
          p.id === propertyId ? { ...p, boostScore: data.boostScore } : p
        ));
        setBoostToast(`🚀 Listing Boosted! Total Score: ${data.boostScore}`);
      } else {
        setBoostToast(data.message || 'Boost failed.');
      }
    } catch {
      setBoostToast('Connection error. Try again.');
    } finally {
      setBoostingId(null);
      setTimeout(() => setBoostToast(''), 3000);
    }
  };

  const handleCall = async (property: Property) => {
    // Already revealed — just open dialer
    if (revealedCalls[property.id]) {
      window.open(`tel:${property.mobile}`);
      return;
    }
    setCallingId(property.id);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:8000/api/v1/credits/track-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ propertyId: property.id }),
      });
      const data = await res.json();
      if (data.allowed === false) {
        setBoostToast(data.message || 'Insufficient credits to reveal number.');
        setTimeout(() => setBoostToast(''), 3000);
        return;
      }
      // Reveal phone & update credits
      setRevealedCalls(prev => ({ ...prev, [property.id]: property.mobile }));
      if (data.newCredits !== undefined) {
        const updatedUser = { ...user, credits: data.newCredits };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      // Track Analytics Event silently
      fetch(`http://localhost:8000/api/v1/properties/${property.id}/analytics`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ eventType: 'CALL' })
      }).catch(err => console.error('Failed to track call analytics:', err));

      setBoostToast(`📞 Number revealed! 1 credit used.`);
      setTimeout(() => setBoostToast(''), 2500);
      window.open(`tel:${property.mobile}`);
    } catch {
      // On error, allow call anyway
      setRevealedCalls(prev => ({ ...prev, [property.id]: property.mobile }));
      window.open(`tel:${property.mobile}`);
    } finally {
      setCallingId(null);
    }
  };

  const handleOpenAnalysis = async (property: Property) => {
    setAnalyzedProperty(property);
    setShowAnalysisModal(true);
    setAnalysisLoading(true);
    setAnalysisResult(null);

    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/analyze-investment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          price: property.price,
          propertyType: property.propertyType,
          city: property.city,
          location: property.location,
          areaSize: property.areaSize,
          areaUnit: property.areaUnit,
          purpose: property.purpose,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisResult(data.analysis);
      } else {
        setAnalysisResult({ error: 'Failed to retrieve analysis.' });
      }
    } catch (err) {
      setAnalysisResult({ error: 'Failed to connect to AI engine.' });
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleCardEstimate = async (property: Property) => {
    if (estimatingIds.includes(property.id)) return;
    setEstimatingIds(prev => [...prev, property.id]);
    setActiveInfoCard(property.id);

    try {
      const [estimateRes, analysisRes] = await Promise.all([
        fetch('http://localhost:8000/api/v1/ai/estimate-price', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            city: property.city,
            location: property.location,
            propertyType: property.propertyType,
            areaSize: property.areaSize,
            areaUnit: property.areaUnit,
            bedrooms: property.bedrooms || null,
            purpose: property.purpose,
          }),
        }),
        fetch('http://localhost:8000/api/v1/ai/analyze-investment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            price: property.price,
            propertyType: property.propertyType,
            city: property.city,
            location: property.location,
            areaSize: property.areaSize,
            areaUnit: property.areaUnit,
            purpose: property.purpose,
          }),
        }),
      ]);

      const estimateData = await estimateRes.json();
      const analysisData = await analysisRes.json();
      console.log('AI estimate response for', property.id, estimateData);
      console.log('AI analysis response for', property.id, analysisData);

      if (estimateData.success) {
        setPropertyEstimates(prev => ({ ...prev, [property.id]: estimateData.estimation }));
      } else {
        setPropertyEstimates(prev => ({ ...prev, [property.id]: { error: estimateData.message || 'Estimate failed' } }));
      }

      if (analysisData.success) {
        setPropertyAnalyses(prev => ({ ...prev, [property.id]: analysisData.analysis }));
      } else {
        setPropertyAnalyses(prev => ({ ...prev, [property.id]: { error: analysisData.message || 'Analysis failed' } }));
      }
    } catch (err) {
      setPropertyEstimates(prev => ({ ...prev, [property.id]: { error: 'Connection error' } }));
      setPropertyAnalyses(prev => ({ ...prev, [property.id]: { error: 'Connection error' } }));
    } finally {
      setEstimatingIds(prev => prev.filter(id => id !== property.id));
    }
  };

  const toggleCompareProperty = (property: Property) => {
    if (selectedForCompare.some(p => p.id === property.id)) {
      setSelectedForCompare(selectedForCompare.filter(p => p.id !== property.id));
    } else {
      if (selectedForCompare.length >= 2) {
        alert('You can select a maximum of 2 properties for side-by-side AI comparison.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, property]);
    }
  };

  const handleOpenCompareModal = async () => {
    if (selectedForCompare.length < 2) return;
    setShowCompareModal(true);
    setCompareLoading(true);
    setCompareResult(null);

    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/compare-properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyA: selectedForCompare[0],
          propertyB: selectedForCompare[1]
        }),
      });

      const data = await response.json();
      if (data.success) {
        setCompareResult(data.comparison);
      } else {
        setCompareResult({ error: 'Failed to generate comparison analysis.' });
      }
    } catch (err) {
      setCompareResult({ error: 'Failed to connect to AI comparison engine.' });
    } finally {
      setCompareLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Format Price helper
  const formatPrice = (price: number, currency: string) => {
    if (currency === 'PKR') {
      if (price >= 10000000) {
        return `PKR ${(price / 10000000).toFixed(2)} Crore`;
      } else if (price >= 100000) {
        return `PKR ${(price / 100000).toFixed(2)} Lakh`;
      }
      return `PKR ${price.toLocaleString()}`;
    }
    return `${currency} ${price.toLocaleString()}`;
  };

  // Deal rating helper for card badge
  const getDealBadge = (property: Property) => {
    const loc = (property.location || "").toLowerCase();
    if (loc.includes('dha') || loc.includes('bahria') || loc.includes('gulberg')) {
      return { text: 'Great Deal 🔥', class: 'ep-deal-great' };
    }
    return { text: 'Fair Price ⚖️', class: 'ep-deal-fair' };
  };

  // Filter properties locally
  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(search.toLowerCase()) ||
      property.location.toLowerCase().includes(search.toLowerCase()) ||
      property.description.toLowerCase().includes(search.toLowerCase());

    const matchesCity =
      selectedCity === 'All Cities' ||
      property.city.toLowerCase() === selectedCity.toLowerCase();

    const matchesCategory =
      selectedCategory === 'All Categories' ||
      property.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesPurpose =
      selectedPurpose === 'All' ||
      property.purpose.toLowerCase() === selectedPurpose.toLowerCase();

    return matchesSearch && matchesCity && matchesCategory && matchesPurpose;
  });

  return (
    <div className="ep-container">
      {/* Boost Toast */}
      {boostToast && (
        <div className="ep-boost-toast">{boostToast}</div>
      )}
      {/* ── NAVBAR ── */}
      <nav className="ep-navbar">
        <div className="ep-nav-logo" onClick={() => navigate('/home')}>
          <img src={sresLogo} alt="SRES Logo" />
          <span>Smart Real Estate</span>
        </div>
        <div className="ep-nav-actions">
          <button className="ep-back-btn" onClick={() => navigate('/home')}>
            <ArrowLeft size={16} /> Dashboard
          </button>
          <button className="ep-add-btn" onClick={() => navigate('/add-property')}>
            Add Property
          </button>
        </div>
      </nav>

      {/* ── FILTER & HERO BAR ── */}
      <div className="ep-header">
        <div className="ep-header-text">
          <h1>Explore Available Listings</h1>
          <p>Find the best properties for sale and rent with AI deal metrics & smart comparisons.</p>
        </div>

        {/* ── FILTER CONTROLS ── */}
        <div className="ep-filter-card">
          <div className="ep-search-box">
            <Search size={18} className="ep-search-icon" />
            <input
              type="text"
              placeholder="Search by title, location or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="ep-dropdowns-row">
            {/* Purpose */}
            <div className="ep-filter-group">
              <label>Purpose</label>
              <div className="ep-purpose-btns">
                <button
                  type="button"
                  className={selectedPurpose === 'All' ? 'active' : ''}
                  onClick={() => setSelectedPurpose('All')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={selectedPurpose === 'Sell' ? 'active' : ''}
                  onClick={() => setSelectedPurpose('Sell')}
                >
                  Buy
                </button>
                <button
                  type="button"
                  className={selectedPurpose === 'Rent' ? 'active' : ''}
                  onClick={() => setSelectedPurpose('Rent')}
                >
                  Rent
                </button>
              </div>
            </div>

            {/* Category */}
            <div className="ep-filter-group">
              <label>Property Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="ep-select"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="ep-filter-group">
              <label>City</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="ep-select"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── LISTINGS GRID ── */}
      <main className="ep-main-content">
        {loading ? (
          <div className="ep-loader-container">
            <span className="ep-loader"></span>
            <p>Loading listings...</p>
          </div>
        ) : error ? (
          <div className="ep-error-container">
            <Info size={32} className="ep-error-icon" />
            <p>{error}</p>
            <button onClick={fetchProperties} className="ep-retry-btn">Retry</button>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="ep-empty-container">
            <Building2 size={48} className="ep-empty-icon" />
            <h3>No Properties Found</h3>
            <p>Try adjusting your filters or search keywords to find listings.</p>
          </div>
        ) : (
          <div className="ep-grid">
            {filteredProperties.map((property) => {
              const deal = getDealBadge(property);
              const isSelected = selectedForCompare.some(p => p.id === property.id);

              return (
                <div key={property.id} className={`ep-card ${isSelected ? 'ep-card-selected' : ''}`}>
                  {/* Image & Tags */}
                  <div className="ep-card-image-box">
                    <img
                      src={property.images && property.images.length > 0 ? property.images[0] : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80'}
                      alt={property.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                    <div className="ep-card-tags">
                      {property.isFeatured && (
                        <span className="ep-tag ep-tag-featured">
                          📢 AD | Featured
                        </span>
                      )}
                      <span className={`ep-tag ep-purpose-${property.purpose.toLowerCase()}`}>
                        For {property.purpose}
                      </span>
                      <span className="ep-tag ep-category">
                        {property.category === 'Home' && <Home size={12} />}
                        {property.category === 'Plots' && <Trees size={12} />}
                        {property.category === 'Commercial' && <Building2 size={12} />}
                        {property.propertyType}
                      </span>
                      <span className={`ep-tag ${deal.class}`}>
                        {deal.text}
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`ep-compare-check-btn ${isSelected ? 'active' : ''}`}
                      onClick={() => toggleCompareProperty(property)}
                    >
                      {isSelected ? <CheckCircle2 size={14} /> : <Scale size={14} />}
                      {isSelected ? 'Selected' : 'Compare'}
                    </button>
                  </div>

                  {/* Listing Details */}
                  <div className="ep-card-details">
                    <div className="ep-card-price-row">
                      <span className="ep-price">{formatPrice(property.price, property.currency)}</span>
                      {property.installment && <span className="ep-badge-installment">Installments</span>}
                    </div>
                    <h3 className="ep-title">{property.title}</h3>
                    <p className="ep-location">
                      <MapPin size={14} className="ep-icon-pin" /> {property.location}, {property.city}
                    </p>
                    <p className="ep-description">{property.description}</p>

                    {/* Property Specs */}
                    <div className="ep-card-specs">
                      {property.bedrooms && (
                        <span className="ep-spec-item">
                          <Bed size={15} /> {property.bedrooms} Bed
                        </span>
                      )}
                      {property.bathrooms && (
                        <span className="ep-spec-item">
                          <Bath size={15} /> {property.bathrooms} Bath
                        </span>
                      )}
                      <span className="ep-spec-item font-semibold">
                        {property.areaSize} {property.areaUnit}
                      </span>
                    </div>

                    {/* Amenities */}
                    {property.amenities && property.amenities.length > 0 && (
                      <div className="ep-card-amenities">
                        {property.amenities.slice(0, 3).map((a) => (
                          <span key={a} className="ep-amenity-pill">{a}</span>
                        ))}
                        {property.amenities.length > 3 && (
                          <span className="ep-amenity-pill ep-more-amenities">+{property.amenities.length - 3} more</span>
                        )}
                      </div>
                    )}

                    {/* AI Neighborhood Score */}
                    <div className="ep-card-ai-score">
                      <div className="ep-ai-score-header">
                        <Sparkles size={12} className="ep-ai-score-icon" />
                        <span>AI Neighborhood Score</span>
                      </div>
                      <div className="ep-ai-score-bars">
                        <div className="ep-score-item">
                          <span className="ep-score-lbl">Safety</span>
                          <div className="ep-score-track"><div className="ep-score-fill" style={{ width: `${(property.id % 4) * 10 + 60}%` }}></div></div>
                        </div>
                        <div className="ep-score-item">
                          <span className="ep-score-lbl">Schools</span>
                          <div className="ep-score-track"><div className="ep-score-fill" style={{ width: `${(property.id % 5) * 12 + 40}%` }}></div></div>
                        </div>
                        <div className="ep-score-item">
                          <span className="ep-score-lbl">Walkability</span>
                          <div className="ep-score-track"><div className="ep-score-fill" style={{ width: `${(property.id % 3) * 20 + 30}%` }}></div></div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Footer */}
                    <div className="ep-card-footer-row">
                      <button
                        type="button"
                        className={`ep-contact-btn-sm ${revealedCalls[property.id] ? 'ep-call-revealed' : ''}`}
                        onClick={() => handleCall(property)}
                        disabled={callingId === property.id}
                        title={revealedCalls[property.id] ? property.mobile : 'Click to reveal number (1 credit)'}
                      >
                        {callingId === property.id ? (
                          <><span className="ep-boost-spin"></span> Connecting...</>
                        ) : revealedCalls[property.id] ? (
                          <><Phone size={13} /> {revealedCalls[property.id]}</>
                        ) : (
                          <><Phone size={13} /> Call (1 credit)</>
                        )}
                      </button>
                        <button 
                          type="button" 
                          className="ep-ai-analysis-btn"
                          onClick={() => handleOpenAnalysis(property)}
                        >
                          <Sparkles size={13} /> AI Analysis
                        </button>

                        <button
                          type="button"
                          className="ep-ai-estimate-btn"
                          onClick={() => handleCardEstimate(property)}
                          disabled={estimatingIds.includes(property.id)}
                        >
                          {estimatingIds.includes(property.id) ? 'Estimating...' : <><Zap size={13} /> AI Estimate</>}
                        </button>

                        <button
                          type="button"
                          className="ep-ask-ai-btn"
                          onClick={() => window.dispatchEvent(new CustomEvent('sres-open-ai', { detail: { property } }))}
                        >
                          <HelpCircle size={13} /> Ask AI
                        </button>
                    </div>

                      {/* AI Estimate + Analysis Summary */}
                      {(propertyEstimates[property.id] || propertyAnalyses[property.id]) && (
                        <div className="ep-card-ai-summary">
                          {propertyEstimates[property.id] && (
                            propertyEstimates[property.id].error ? (
                              <p className="ep-estimate-error">{propertyEstimates[property.id].error}</p>
                            ) : (
                              <div className="ep-card-ai-summary-row">
                                <span className="ep-card-ai-badge">Estimate: {propertyEstimates[property.id].estimatedPriceFormatted || (propertyEstimates[property.id].rangeLowFormatted && propertyEstimates[property.id].rangeHighFormatted ? `${propertyEstimates[property.id].rangeLowFormatted} - ${propertyEstimates[property.id].rangeHighFormatted}` : (propertyEstimates[property.id].range || propertyEstimates[property.id].estimatedRange || 'Estimate unavailable'))}</span>
                                {propertyEstimates[property.id].confidence && (
                                  <span className="ep-card-ai-badge">Confidence: {propertyEstimates[property.id].confidence} ({propertyEstimates[property.id].confidencePct}%)</span>
                                )}
                              </div>
                            )
                          )}

                          {propertyAnalyses[property.id] && (
                            propertyAnalyses[property.id].error ? (
                              <p className="ep-estimate-error">{propertyAnalyses[property.id].error}</p>
                            ) : (
                              <>
                                <div className="ep-card-ai-summary-row">
                                  <span className="ep-card-ai-badge">Grade: {propertyAnalyses[property.id].investmentGrade}</span>
                                  <span className="ep-card-ai-badge">Score: {propertyAnalyses[property.id].rentabilityScore} / 10</span>
                                  {propertyAnalyses[property.id].estimatedRent3Yr && (
                                    <span className="ep-card-ai-badge">Rent 3yr: {propertyAnalyses[property.id].estimatedRent3Yr}</span>
                                  )}
                                </div>
                                <p className="ep-card-ai-advice">{propertyAnalyses[property.id].smartAdvice?.[0] || propertyAnalyses[property.id].disclaimer}</p>
                              </>
                            )
                          )}
                        </div>
                      )}

                    {/* Boost & Ad Row */}
                    <div className="ep-boost-row">
                      {(property as any).boostScore > 0 && (
                        <span className="ep-boost-badge">
                          <Zap size={11} /> Score: {(property as any).boostScore}
                        </span>
                      )}
                      <div className="ep-boost-actions">
                        <button
                          type="button"
                          className={`ep-ad-btn ${property.isFeatured ? 'ep-ad-active' : ''}`}
                          onClick={() => handleFeatureAd(property.id)}
                          disabled={featuringId === property.id || property.isFeatured}
                          title={property.isFeatured ? 'Already a Featured Ad' : 'Promote listing as Advertisement (25 credits)'}
                        >
                          {featuringId === property.id ? (
                            <><span className="ep-boost-spin"></span> Promoting...</>
                          ) : property.isFeatured ? (
                            <>📢 Featured Ad</>
                          ) : (
                            <>📢 Ad (25cr)</>
                          )}
                        </button>
                        <button
                          type="button"
                          className="ep-boost-btn"
                          onClick={() => handleBoost(property.id, 10)}
                          disabled={boostingId === property.id}
                          title="Spend 10 credits to boost this listing higher"
                        >
                          {boostingId === property.id
                            ? <><span className="ep-boost-spin"></span> Boosting...</>
                            : <><Zap size={12} /> Boost (10cr)</>}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ── FLOATING COMPARE TOOLBAR ── */}
      {selectedForCompare.length > 0 && (
        <div className="ep-compare-toolbar">
          <div className="ep-compare-tb-info">
            <Scale size={20} className="ep-compare-tb-icon" />
            <span><strong>{selectedForCompare.length}</strong> of 2 properties selected to compare</span>
          </div>
          <div className="ep-compare-tb-actions">
            <button
              type="button"
              className="ep-compare-tb-clear"
              onClick={() => setSelectedForCompare([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="ep-compare-tb-btn"
              disabled={selectedForCompare.length < 2}
              onClick={handleOpenCompareModal}
            >
              <Zap size={16} /> Compare Properties with AI
            </button>
          </div>
        </div>
      )}

      {/* ── AI PROPERTY COMPARISON MODAL ── */}
      {showCompareModal && (
        <div className="ep-modal-overlay" onClick={() => setShowCompareModal(false)}>
          <div className="ep-modal ep-compare-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ep-modal-header">
              <div className="ep-modal-title">
                <Scale size={22} className="ep-ai-icon" />
                <h3>AI Side-by-Side Property Comparison</h3>
              </div>
              <button type="button" className="ep-modal-close" onClick={() => setShowCompareModal(false)}>×</button>
            </div>

            <div className="ep-modal-body">
              {compareLoading && (
                <div className="ep-modal-loading">
                  <span className="ep-loader"></span>
                  <p>AI is comparing metrics, rental yields, price per Marla, and ROI projections...</p>
                </div>
              )}

              {compareResult && !compareLoading && (
                <div className="ep-compare-content">
                  {compareResult.error ? (
                    <p className="ep-modal-error">{compareResult.error}</p>
                  ) : (
                    <>
                      {/* Winner Banner */}
                      <div className="ep-winner-banner">
                        <Trophy size={26} className="ep-winner-icon" />
                        <div>
                          <h4>AI Recommendation: {compareResult.winner}</h4>
                          <p>{compareResult.winnerReason}</p>
                        </div>
                      </div>

                      {/* Side by side table */}
                      <div className="ep-compare-table">
                        <div className="ep-compare-col header-col">
                          <div className="ep-cmp-cell label-cell">Property Title</div>
                          <div className="ep-cmp-cell label-cell">Price</div>
                          <div className="ep-cmp-cell label-cell">Location & City</div>
                          <div className="ep-cmp-cell label-cell">Property Type</div>
                          <div className="ep-cmp-cell label-cell">Size</div>
                          <div className="ep-cmp-cell label-cell">Price / Marla</div>
                          <div className="ep-cmp-cell label-cell">Rental Yield</div>
                          <div className="ep-cmp-cell label-cell">3-Year ROI</div>
                          <div className="ep-cmp-cell label-cell">Overall AI Rating</div>
                        </div>

                        <div className="ep-compare-col prop-col">
                          <div className="ep-cmp-cell val-cell font-bold">{compareResult.propertyA.title}</div>
                          <div className="ep-cmp-cell val-cell price-val">{compareResult.propertyA.priceFormatted}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyA.location}, {compareResult.propertyA.city}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyA.propertyType}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyA.areaSize} {compareResult.propertyA.areaUnit}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyA.pricePerMarlaFormatted}</div>
                          <div className="ep-cmp-cell val-cell text-green font-bold">{compareResult.propertyA.rentalYield}</div>
                          <div className="ep-cmp-cell val-cell text-green font-bold">+{compareResult.propertyA.roi3Yr}</div>
                          <div className="ep-cmp-cell val-cell badge-val">{compareResult.propertyA.score} / 10</div>
                        </div>

                        <div className="ep-compare-col prop-col">
                          <div className="ep-cmp-cell val-cell font-bold">{compareResult.propertyB.title}</div>
                          <div className="ep-cmp-cell val-cell price-val">{compareResult.propertyB.priceFormatted}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyB.location}, {compareResult.propertyB.city}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyB.propertyType}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyB.areaSize} {compareResult.propertyB.areaUnit}</div>
                          <div className="ep-cmp-cell val-cell">{compareResult.propertyB.pricePerMarlaFormatted}</div>
                          <div className="ep-cmp-cell val-cell text-green font-bold">{compareResult.propertyB.rentalYield}</div>
                          <div className="ep-cmp-cell val-cell text-green font-bold">+{compareResult.propertyB.roi3Yr}</div>
                          <div className="ep-cmp-cell val-cell badge-val">{compareResult.propertyB.score} / 10</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="ep-modal-footer">
              <button type="button" className="ep-modal-done-btn" onClick={() => setShowCompareModal(false)}>
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── AI ANALYSIS MODAL ── */}
      {showAnalysisModal && analyzedProperty && (
        <div className="ep-modal-overlay" onClick={() => setShowAnalysisModal(false)}>
          <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ep-modal-header">
              <div className="ep-modal-title">
                <Brain size={20} className="ep-ai-icon" />
                <h3>AI Investment Analysis</h3>
              </div>
              <button type="button" className="ep-modal-close" onClick={() => setShowAnalysisModal(false)}>×</button>
            </div>
            
            <div className="ep-modal-body">
              <div className="ep-modal-property-info">
                <h4>{analyzedProperty.title}</h4>
                <p><MapPin size={12} /> {analyzedProperty.location}, {analyzedProperty.city}</p>
              </div>

              {analysisLoading && (
                <div className="ep-modal-loading">
                  <span className="ep-loader"></span>
                  <p>AI is analyzing area trends, rentability indices, and projected valuations...</p>
                </div>
              )}

              {analysisResult && !analysisLoading && (
                <div className="ep-analysis-results">
                  {analysisResult.error ? (
                    <p className="ep-modal-error">{analysisResult.error}</p>
                  ) : (
                    <>
                      {/* Top stats */}
                      <div className="ep-analysis-grid">
                        <div className="ep-analysis-stat">
                          <span className="ep-stat-key">Rentability Index</span>
                          <span className="ep-stat-val">{analysisResult.rentabilityScore} / 10</span>
                        </div>
                        <div className="ep-analysis-stat">
                          <span className="ep-stat-key">Investment Grade</span>
                          <span className={`ep-stat-val ep-grade-${analysisResult.investmentGrade.toLowerCase().replace('+', 'plus')}`}>
                            {analysisResult.investmentGrade}
                          </span>
                        </div>
                        <div className="ep-analysis-stat">
                          <span className="ep-stat-key">Annual Appreciation</span>
                          <span className="ep-stat-val text-green">{analysisResult.annualAppreciation}</span>
                        </div>
                        <div className="ep-analysis-stat">
                          <span className="ep-stat-key">Projected Rent (3Yr)</span>
                          <span className="ep-stat-val">{analysisResult.estimatedRent3Yr}</span>
                        </div>
                      </div>

                      {/* Appreciation projection */}
                      <div className="ep-projection-card">
                        <h5 className="ep-projection-title"><TrendingUp size={14} /> Capital Growth Projections</h5>
                        <div className="ep-projection-row">
                          <div className="ep-proj-item">
                            <span className="ep-proj-lbl">3-Year Appreciation</span>
                            <span className="ep-proj-val">+{analysisResult.appreciation3Yr}</span>
                          </div>
                          <div className="ep-proj-item">
                            <span className="ep-proj-lbl">5-Year Appreciation</span>
                            <span className="ep-proj-val">+{analysisResult.appreciation5Yr}</span>
                          </div>
                        </div>
                      </div>

                      {/* Smart Advice */}
                      <div className="ep-advice-card">
                        <h5 className="ep-advice-title"><Lightbulb size={14} /> Smart Investment Advice</h5>
                        <ul className="ep-advice-list">
                          {analysisResult.smartAdvice.map((adv: string, idx: number) => (
                            <li key={idx} className="ep-advice-item">{adv}</li>
                          ))}
                        </ul>
                      </div>

                      <p className="ep-modal-disclaimer">{analysisResult.disclaimer}</p>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="ep-modal-footer">
              <button type="button" className="ep-modal-done-btn" onClick={() => setShowAnalysisModal(false)}>
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}
      <AiChatbot />
    </div>
  );
};

export default ExploreProperties;

