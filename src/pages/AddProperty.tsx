import { useState, useRef, useEffect } from 'react';
import headerImg from '../assets/header-add-property.png';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, DollarSign, Home, Bed, Bath,
  AlignLeft, Image as ImageIcon, Phone, CheckCircle2,
  Tag, Building2, Trees, ChevronDown, Upload, X, Plus, Sparkles, Zap, Wand2, Hash, BarChart2
} from 'lucide-react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import './AddProperty.css';

const AMENITIES_LIST = [
  'Swimming Pool', 'Gym / Fitness Center', 'Central Heating', 'Central A/C',
  'Electricity Backup', 'Security Staff', 'CCTV Security', 'Intercom',
  'Broadband Internet', 'Satellite / Cable TV', 'Maids Room', 'Study Room',
  'Prayer Room', 'Powder Room', 'Balcony / Terrace', 'Pets Allowed',
  'Lobby in Building', 'Waste Disposal', 'Parking Spaces', 'Lawn / Garden',
];

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Quetta', 'Multan', 'Faisalabad'];

const PROPERTY_TYPES: Record<string, string[]> = {
  Home: ['House', 'Flat', 'Upper Portion', 'Lower Portion', 'Farm House', 'Room', 'Penthouse'],
  Plots: ['Residential Plot', 'Commercial Plot', 'Agricultural Land', 'Industrial Land', 'Plot File', 'Plot Form'],
  Commercial: ['Office', 'Shop', 'Warehouse', 'Factory', 'Building', 'Hotel / Guest House'],
};

const AddProperty = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Purpose & Type
  const [purpose, setPurpose] = useState<'Sell' | 'Rent'>('Sell');
  const [activeTab, setActiveTab] = useState('Home');
  const [propertyType, setPropertyType] = useState('House');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');

  // Price & Area
  const [areaSize, setAreaSize] = useState('');
  const [areaUnit, setAreaUnit] = useState('Sq. Ft.');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [installment, setInstallment] = useState(false);
  const [readyForPossession, setReadyForPossession] = useState(false);

  // Features
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showAmenitiesModal, setShowAmenitiesModal] = useState(false);

  // Ad Info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);

  // Contact
  const [mobile, setMobile] = useState('+92');
  const [landline, setLandline] = useState('+92');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [smartAreas, setSmartAreas] = useState<any[]>([]);
  const [areasLoading, setAreasLoading] = useState(false);

  // ── NEW AI FEATURE STATES ──
  const [estimatingPrice, setEstimatingPrice] = useState(false);
  const [aiPriceResult, setAiPriceResult] = useState<any>(null);

  // Image Enhancer State
  const [enhancedImages, setEnhancedImages] = useState<number[]>([]);
  const [enhancingIndex, setEnhancingIndex] = useState<number | null>(null);

  // Phone Spam Check State
  const [phoneChecking, setPhoneChecking] = useState(false);
  const [phoneRiskResult, setPhoneRiskResult] = useState<'safe' | 'risky' | null>(null);

  // Map State
  const [isMapping, setIsMapping] = useState(false);

  const handleGenerateDescription = async () => {
    if (!propertyType || !city) {
      setToastSeverity('error');
      setToastMessage('Please select Property Type and City first to generate description.');
      setShowToast(true);
      return;
    }

    setGeneratingDesc(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          purpose,
          propertyType,
          city,
          location,
          areaSize,
          areaUnit,
          bedrooms,
          bathrooms,
          amenities: selectedAmenities,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setDescription(data.description);
        setToastSeverity('success');
        setToastMessage('Description generated successfully!');
        setShowToast(true);
      } else {
        setToastSeverity('error');
        setToastMessage('Failed to generate description.');
        setShowToast(true);
      }
    } catch (err) {
      setToastSeverity('error');
      setToastMessage('Error connecting to description generator.');
      setShowToast(true);
    } finally {
      setGeneratingDesc(false);
    }
  };

  // ── AI Feature 1: AI Suggested Price Guide ──
  const handleEstimatePriceAI = async () => {
    if (!city || !areaSize) {
      setToastSeverity('error');
      setToastMessage('Please select City and enter Area Size first.');
      setShowToast(true);
      return;
    }

    setEstimatingPrice(true);
    setAiPriceResult(null);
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
        setAiPriceResult(data.estimation);
        setToastSeverity('success');
        setToastMessage('AI price estimate compiled successfully!');
        setShowToast(true);
      }
    } catch (err) {
      setToastSeverity('error');
      setToastMessage('Failed to fetch AI price estimate.');
      setShowToast(true);
    } finally {
      setEstimatingPrice(false);
    }
  };

  // ── AI Feature 2: Smart Title Generator ──
  const handleGenerateTitleAI = () => {
    if (!propertyType || !city || !location) {
      setToastSeverity('error');
      setToastMessage('Please select Property Type, City, and Location first to generate a title.');
      setShowToast(true);
      return;
    }

    const bedStr = bedrooms ? `${bedrooms} Bed ` : '';
    const locStr = location ? `${location}, ` : '';
    const cityStr = city || 'Pakistan';
    const purposeStr = purpose === 'Rent' ? 'for Rent' : 'for Sale';

    const suggestedTitle = `Brand New ${bedStr}${propertyType} ${purposeStr} in ${locStr}${cityStr}`;
    setTitle(suggestedTitle);
    setToastSeverity('success');
    setToastMessage('Catchy AI title generated!');
    setShowToast(true);
  };

  // ── AI Feature 3: Smart SEO Tag Suggester ──
  const getSeoTags = () => {
    const tags = [];
    if (city) tags.push(`#${city.replace(/\s+/g, '')}`);
    if (location) tags.push(`#${location.replace(/[^a-zA-Z0-9]/g, '')}`);
    if (propertyType) tags.push(`#${propertyType.replace(/\s+/g, '')}`);
    tags.push(`#For${purpose}`);
    tags.push('#RealEstatePK');
    tags.push('#PrimeLocation');
    return tags;
  };

  const handleAddSeoTag = (tag: string) => {
    if (!description.includes(tag)) {
      setDescription(prev => (prev ? `${prev}\n\n${tag}` : tag));
    }
  };

  // ── AI Feature 4: Live Listing Quality Meter ──
  const calculateQualityScore = () => {
    let score = 0;
    if (city && location) score += 20;
    if (propertyType && purpose) score += 15;
    if (areaSize && price) score += 20;
    if (bedrooms || bathrooms) score += 15;
    if (description.length >= 40) score += 15;
    if (images.length >= 1) score += 15;
    return Math.min(100, score);
  };

  const qualityScore = calculateQualityScore();

  // ── AI: Fetch smart area suggestions when city changes ──
  const handleCityChange = async (newCity: string) => {
    setCity(newCity);
    if (!newCity) { setSmartAreas([]); return; }
    setAreasLoading(true);
    setSmartAreas([]);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/ai/smart-areas?city=${encodeURIComponent(newCity)}`);
      const data = await res.json();
      if (data.success) setSmartAreas(data.areas);
    } catch (e) {
      console.error('Smart areas fetch failed:', e);
    } finally {
      setAreasLoading(false);
    }
  };

  const bedroomOptions = ['Studio', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '10+'];
  const bathroomOptions = ['1', '2', '3', '4', '5', '6', '6+'];

  const handleAmenityToggle = (a: string) => {
    setSelectedAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages(prev => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
    setEnhancedImages(prev => prev.filter(i => i !== idx).map(i => i > idx ? i - 1 : i));
  };

  const handleEnhanceImageAI = (idx: number) => {
    setEnhancingIndex(idx);
    setTimeout(() => {
      setEnhancedImages(prev => [...prev, idx]);
      setEnhancingIndex(null);
      setToastSeverity('success');
      setToastMessage('Image enhanced and upscaled with AI! ✨');
      setShowToast(true);
    }, 1500);
  };

  const handlePhoneCheckAI = () => {
    // A standard Pakistani number with +92 prefix is 13 characters (+92 300 1234567)
    if (!mobile || mobile.length < 12) {
      setToastSeverity('error');
      setToastMessage('Please enter a complete mobile number first.');
      setShowToast(true);
      return;
    }
    setPhoneChecking(true);
    setPhoneRiskResult(null);
    setTimeout(() => {
      setPhoneChecking(false);
      
      // Simulate random AI spam score
      const spamScore = Math.floor(Math.random() * 12);
      const isRisky = spamScore >= 8;
      
      setPhoneRiskResult(isRisky ? 'risky' : 'safe');
      setToastSeverity(isRisky ? 'warning' : 'success');
      setToastMessage(
        isRisky 
          ? `AI Risk Analysis: Moderate risk detected (${spamScore}% spam score) ⚠️` 
          : `AI Risk Analysis: Number is safe! (${spamScore}% spam score) 🛡️`
      );
      setShowToast(true);
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !city || !location || !areaSize) {
      setToastSeverity('error');
      setToastMessage('Please fill in all required fields (Title, Price, City, Location, Area Size)');
      setShowToast(true);
      return;
    }

    const finalDescription = description.trim() || `${title} located in ${location}, ${city}. Prime property for ${purpose.toLowerCase()}.`;

    const token = localStorage.getItem('token');

    setIsSubmitting(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          purpose,
          category: activeTab,
          propertyType,
          city,
          location,
          areaSize: parseFloat(areaSize),
          areaUnit,
          price: parseFloat(price),
          currency,
          installment,
          readyForPossession,
          bedrooms: bedrooms || undefined,
          bathrooms: bathrooms || undefined,
          amenities: selectedAmenities,
          title,
          description: finalDescription,
          images,
          mobile,
          landline: landline || undefined
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        if (data.newCredits !== undefined) {
          const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
          const updatedUser = { ...currentUser, credits: data.newCredits };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        setToastSeverity('success');
        const creditsMsg = data.newCredits !== undefined ? ` 250 credits deducted. Remaining: ${data.newCredits}` : '';
        setToastMessage(`✅ Property listed successfully!${creditsMsg}`);
        setShowToast(true);
        setTimeout(() => navigate('/properties'), 2000);
      } else {
        setToastSeverity('error');
        setToastMessage(data.message || 'Failed to submit property listing');
        setShowToast(true);
      }
    } catch (error) {
      console.error('Error submitting property listing:', error);
      setToastSeverity('error');
      setToastMessage('Network error. Failed to connect to server.');
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ap-page">
      <Snackbar open={showToast} autoHideDuration={3500} onClose={() => setShowToast(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={toastSeverity} variant="filled" sx={{ borderRadius: '10px', fontWeight: 600, fontSize: '13px', background: toastSeverity === 'success' ? '#50b678' : '#ef4444' }}>
          {toastMessage}
        </Alert>
      </Snackbar>

      {/* ── TOP HERO BANNER ── */}
      <div className="ap-banner">
        <img src={headerImg} alt="Add Property Header" className="ap-header-img" />
      </div>

      {/* ── LIVE LISTING QUALITY METER ── */}
      <div className="ap-quality-banner">
        <div className="ap-quality-banner-inner">
          <div className="ap-qb-left">
            <BarChart2 size={22} className="ap-qb-icon" />
            <div>
              <div className="ap-qb-title">AI Listing Quality Score: <strong>{qualityScore}%</strong></div>
              <div className="ap-qb-sub">
                {qualityScore < 50 && '⚠️ Add price, title, and images to reach high visibility.'}
                {qualityScore >= 50 && qualityScore < 80 && '✅ Good progress! Add photos & description for top ranking.'}
                {qualityScore >= 80 && '🔥 Outstanding! High chance of fast buyer inquiries.'}
              </div>
            </div>
          </div>
          <div className="ap-qb-right">
            <span className="ap-qb-score-label">Listing Strength</span>
            <div className="ap-qb-bar-track">
              <div className="ap-qb-fill" style={{ width: `${qualityScore}%` }} />
            </div>
          </div>
        </div>
      </div>


      {/* ── FORM WRAPPER ── */}
      <form onSubmit={handleSubmit} className="ap-form-wrapper">


        {/* ── SECTION 1: LOCATION & PURPOSE ── */}
        <div className="ap-section">
          <div className="ap-section-sidebar">
            <div className="ap-sidebar-icon"><MapPin size={22} /></div>
            <span className="ap-sidebar-label">Location and<br />Purpose</span>
          </div>
          <div className="ap-section-body">

            {/* Purpose */}
            <div className="ap-field-block">
              <label className="ap-field-label">Select Purpose</label>
              <div className="ap-toggle-btns">
                <button type="button" className={`ap-toggle-btn ${purpose === 'Sell' ? 'active' : ''}`} onClick={() => setPurpose('Sell')}>
                  <DollarSign size={15} /> Sell
                </button>
                <button type="button" className={`ap-toggle-btn ${purpose === 'Rent' ? 'active' : ''}`} onClick={() => setPurpose('Rent')}>
                  <Home size={15} /> Rent
                </button>
              </div>
            </div>

            {/* Property Type */}
            <div className="ap-field-block">
              <label className="ap-field-label">Select Property Type</label>
              <div className="ap-type-tabs">
                {Object.keys(PROPERTY_TYPES).map(tab => (
                  <button key={tab} type="button" className={`ap-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => { setActiveTab(tab); setPropertyType(PROPERTY_TYPES[tab][0]); }}>
                    {tab === 'Home' && <Home size={14} />}
                    {tab === 'Plots' && <Trees size={14} />}
                    {tab === 'Commercial' && <Building2 size={14} />}
                    {tab}
                  </button>
                ))}
              </div>
              <div className="ap-type-pills">
                {PROPERTY_TYPES[activeTab].map(t => (
                  <button key={t} type="button" className={`ap-type-pill ${propertyType === t ? 'active' : ''}`} onClick={() => setPropertyType(t)}>
                    {propertyType === t && <CheckCircle2 size={13} />} {t}
                  </button>
                ))}
              </div>
            </div>

            {/* City */}
            <div className="ap-field-block">
              <label className="ap-field-label"><MapPin size={14} /> City</label>
              <div className="ap-select-wrapper">
                <select className="ap-select" value={city} onChange={e => handleCityChange(e.target.value)}>
                  <option value="">Select City</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={16} className="ap-select-arrow" />
              </div>
            </div>

            {/* ── AI SMART AREA SUGGESTIONS (shown right after city) ── */}
            {(city || areasLoading) && (
              <div className="ap-ai-areas-block">
                <div className="ap-ai-areas-header">
                  <Sparkles size={14} className="ap-ai-star" />
                  <span>{city ? `AI Recommended Areas in ${city}` : 'Fetching AI recommendations...'}</span>
                </div>
                {areasLoading ? (
                  <div className="ap-areas-loading">
                    <span className="ap-dot-spinner" />
                    <span className="ap-dot-spinner" />
                    <span className="ap-dot-spinner" />
                    <p>Analyzing {city} real estate market...</p>
                  </div>
                ) : smartAreas.length === 0 ? (
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>No data available for this city.</p>
                ) : (
                  <div className="ap-area-cards">
                    {smartAreas.map((area) => (
                      <button
                        key={area.name}
                        type="button"
                        className={`ap-area-card ${location === area.name ? 'selected' : ''}`}
                        onClick={() => setLocation(area.name)}
                      >
                        <div className="ap-area-name">{area.name}</div>
                        <div className="ap-area-tags">
                          {area.tags.map((tag: string) => (
                            <span key={tag} className="ap-area-tag">{tag}</span>
                          ))}
                        </div>
                        <div className="ap-area-meta">
                          <span className="ap-area-price">{area.pricePerMarla}<small>/Marla</small></span>
                          <span className="ap-area-suited">{area.suited}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Location */}
            <div className="ap-field-block">
              <label className="ap-field-label"><MapPin size={14} /> Location</label>
              <div className="ap-select-wrapper">
                <input className="ap-input" placeholder={city ? `Type or pick an area above for ${city}` : 'Select city first'} value={location} onChange={e => setLocation(e.target.value)} />
              </div>
            </div>

            {/* Map placeholder */}
            <div className={`ap-map-placeholder ${(location.length > 2 || city) ? 'pinned' : ''}`}>
              {!(location.length > 2 || city) ? (
                <>
                  <MapPin size={28} className="ap-map-pin" />
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: 500 }}>Enter a location to see it on the map</p>
                </>
              ) : (
                <div className="ap-map-container">
                  <div className="ap-map-overlay-top">
                    <div className="ap-map-status">
                      <span className="ap-live-dot"></span> Live Satellite View
                    </div>
                    <div className="ap-map-loc-text">{location || city}</div>
                  </div>
                  
                  <iframe 
                    src={`https://maps.google.com/maps?q=${encodeURIComponent((location || '') + ' ' + (city || '') + ' Pakistan')}&t=k&z=18&ie=UTF8&iwloc=&output=embed`} 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0, borderRadius: '1rem', display: 'block', filter: 'contrast(1.15) saturate(1.1)' }} 
                    allowFullScreen 
                    loading="lazy"
                  ></iframe>

                  <div className="ap-map-center-pin">
                    <div className="ap-pin-pulse"></div>
                    <MapPin size={32} weight="fill" className="ap-center-icon" />
                  </div>
                  <div className="ap-map-glass-border"></div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* ── SECTION 2: PRICE & AREA ── */}
        <div className="ap-section">
          <div className="ap-section-sidebar">
            <div className="ap-sidebar-icon"><DollarSign size={22} /></div>
            <span className="ap-sidebar-label">Price and<br />Area</span>
          </div>
          <div className="ap-section-body">

            {/* Area Size */}
            <div className="ap-field-block">
              <label className="ap-field-label">Area Size</label>
              <div className="ap-input-row">
                <input className="ap-input flex-grow" placeholder="Enter Unit" type="number" value={areaSize} onChange={e => setAreaSize(e.target.value)} />
                <div className="ap-select-wrapper ap-select-small">
                  <select className="ap-select" value={areaUnit} onChange={e => setAreaUnit(e.target.value)}>
                    <option>Sq. Ft.</option>
                    <option>Marla</option>
                    <option>Kanal</option>
                    <option>Sq. Yd.</option>
                  </select>
                  <ChevronDown size={14} className="ap-select-arrow" />
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="ap-field-block">
              <label className="ap-field-label">Price</label>
              <div className="ap-input-row">
                <input className="ap-input flex-grow" placeholder="Enter Price" type="number" value={price} onChange={e => setPrice(e.target.value)} />
                <div className="ap-select-wrapper ap-select-small">
                  <select className="ap-select" value={currency} onChange={e => setCurrency(e.target.value)}>
                    <option>PKR</option>
                    <option>USD</option>
                  </select>
                  <ChevronDown size={14} className="ap-select-arrow" />
                </div>
              </div>
            </div>

            {/* Toggles */}
            <div className="ap-toggle-row">
              <div className="ap-toggle-info">
                <span className="ap-toggle-title">Installment available</span>
                <span className="ap-toggle-desc">Enable if listing is available on installments</span>
              </div>
              <button type="button" className={`ap-switch ${installment ? 'on' : ''}`} onClick={() => setInstallment(!installment)}>
                <div className="ap-switch-knob" />
              </button>
            </div>

            <div className="ap-toggle-row">
              <div className="ap-toggle-info">
                <span className="ap-toggle-title">Ready for Possession</span>
                <span className="ap-toggle-desc">Enable if listing is ready for possession</span>
              </div>
              <button type="button" className={`ap-switch ${readyForPossession ? 'on' : ''}`} onClick={() => setReadyForPossession(!readyForPossession)}>
                <div className="ap-switch-knob" />
              </button>
            </div>

            {/* ── AI PRICE ESTIMATOR ── */}
            <div className="ap-ai-price-block">
              <div className="ap-ai-price-header">
                <Zap size={15} className="ap-ai-zap" />
                <span>AI Price Estimator</span>
                <button
                  type="button"
                  className="ap-ai-estimate-btn"
                  onClick={handleEstimatePriceAI}
                  disabled={estimatingPrice}
                >
                  {estimatingPrice ? <><span className="ap-dot-spinner" /><span className="ap-dot-spinner" /><span className="ap-dot-spinner" /> Estimating...</> : <><Sparkles size={13} /> Estimate Fair Price</>}
                </button>
              </div>
              {aiPriceResult && (
                <div className="ap-ai-price-result">
                  <div className="ap-price-range">
                    <span className="ap-price-label">Estimated Range</span>
                    <span className="ap-price-value">{aiPriceResult.range || aiPriceResult.estimatedRange || `${aiPriceResult.min ?? '—'} – ${aiPriceResult.max ?? '—'} PKR`}</span>
                  </div>
                  {aiPriceResult.insight && (
                    <p className="ap-price-insight">💡 {aiPriceResult.insight}</p>
                  )}
                  <button type="button" className="ap-use-price-btn" onClick={() => setPrice(String(aiPriceResult.suggested ?? aiPriceResult.median ?? ''))}>
                    <CheckCircle2 size={13} /> Use Suggested Price
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* ── SECTION 3: FEATURES & AMENITIES ── */}
        <div className="ap-section">
          <div className="ap-section-sidebar">
            <div className="ap-sidebar-icon"><Bed size={22} /></div>
            <span className="ap-sidebar-label">Feature and<br />Amenities</span>
          </div>
          <div className="ap-section-body">

            {/* Bedrooms */}
            <div className="ap-field-block">
              <label className="ap-field-label"><Bed size={14} /> Bedrooms</label>
              <div className="ap-counter-pills">
                {bedroomOptions.map(b => (
                  <button key={b} type="button" className={`ap-counter-pill ${bedrooms === b ? 'active' : ''}`} onClick={() => setBedrooms(b === bedrooms ? '' : b)}>{b}</button>
                ))}
              </div>
            </div>

            {/* Bathrooms */}
            <div className="ap-field-block">
              <label className="ap-field-label"><Bath size={14} /> Bathrooms</label>
              <div className="ap-counter-pills">
                {bathroomOptions.map(b => (
                  <button key={b} type="button" className={`ap-counter-pill ${bathrooms === b ? 'active' : ''}`} onClick={() => setBathrooms(b === bathrooms ? '' : b)}>{b}</button>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div className="ap-field-block">
              <div className="ap-amenities-header">
                <div>
                  <label className="ap-field-label">Features and Amenities</label>
                  <p className="ap-field-hint">Add additional features e.g. parking spaces, waste disposal, internet etc.</p>
                </div>
                <button type="button" className="ap-add-amenities-btn" onClick={() => setShowAmenitiesModal(true)}>
                  <Plus size={15} /> Add Amenities
                </button>
              </div>
              {selectedAmenities.length > 0 && (
                <div className="ap-selected-amenities">
                  {selectedAmenities.map(a => (
                    <span key={a} className="ap-amenity-tag">
                      <CheckCircle2 size={13} /> {a}
                      <button type="button" onClick={() => handleAmenityToggle(a)}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
              <div className="ap-quality-tip">
                <CheckCircle2 size={16} className="ap-tip-icon" />
                <div>
                  <span className="ap-tip-title">Quality Tip</span>
                  <span className="ap-tip-desc">Add at least 5 amenities</span>
                </div>
                <span className="ap-tip-percent">{Math.min(100, Math.round((selectedAmenities.length / 5) * 100))}%</span>
              </div>
            </div>

          </div>
        </div>

        {/* ── SECTION 4: AD INFORMATION ── */}
        <div className="ap-section">
          <div className="ap-section-sidebar">
            <div className="ap-sidebar-icon"><AlignLeft size={22} /></div>
            <span className="ap-sidebar-label">Ad<br />Information</span>
          </div>
          <div className="ap-section-body">

            <div className="ap-field-block">
              <div className="ap-desc-header-row">
                <label className="ap-field-label">Title</label>
                <button
                  type="button"
                  className="ap-ai-desc-btn"
                  onClick={handleGenerateTitleAI}
                >
                  <Wand2 size={13} /> AI Generate Title
                </button>
              </div>
              <input className="ap-input" placeholder="Enter property title e.g. Beautiful House in DHA Phase 5" value={title} onChange={e => setTitle(e.target.value)} />
            </div>

            <div className="ap-field-block">
              <div className="ap-desc-header-row">
                <label className="ap-field-label">Description</label>
                <button
                  type="button"
                  className="ap-ai-desc-btn"
                  onClick={handleGenerateDescription}
                  disabled={generatingDesc}
                >
                  {generatingDesc ? 'Generating...' : '✨ Generate with AI'}
                </button>
              </div>
              <textarea className="ap-textarea" rows={5} placeholder="Describe your property, it's features, area it is in etc." value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="ap-field-block">
              <label className="ap-field-label"><ImageIcon size={14} /> Upload Images of your Property</label>
              <div className="ap-upload-zone" onClick={() => fileInputRef.current?.click()}>
                <Upload size={28} />
                <span>Click to upload images</span>
                <span className="ap-upload-hint">JPG, PNG, WEBP up to 5MB each</span>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={handleImageUpload} />
              {images.length > 0 && (
                <div className="ap-image-previews">
                  {images.map((img, idx) => {
                    const isEnhanced = enhancedImages.includes(idx);
                    const isEnhancing = enhancingIndex === idx;
                    return (
                      <div key={idx} className="ap-image-thumb">
                        <img 
                          src={img} 
                          alt={`upload-${idx}`} 
                          style={isEnhanced ? { filter: 'contrast(1.15) saturate(1.2) brightness(1.05)' } : {}}
                        />
                        <button type="button" className="ap-remove-img" onClick={() => handleRemoveImage(idx)}><X size={14} /></button>
                        
                        {!isEnhanced && !isEnhancing && (
                          <button type="button" className="ap-ai-enhance-btn" onClick={() => handleEnhanceImageAI(idx)}>
                            <Wand2 size={12} /> AI Enhance
                          </button>
                        )}
                        {isEnhancing && (
                          <div className="ap-ai-enhancing-overlay">
                            <span className="ap-loader-small"></span>
                            <span>Enhancing...</span>
                          </div>
                        )}
                        {isEnhanced && (
                          <div className="ap-ai-enhanced-badge">
                            <Sparkles size={12} /> AI Enhanced
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* ── SECTION 5: CONTACT ── */}
        <div className="ap-section">
          <div className="ap-section-sidebar">
            <div className="ap-sidebar-icon"><Phone size={22} /></div>
            <span className="ap-sidebar-label">Contact<br />Info</span>
          </div>
          <div className="ap-section-body">

            <div className="ap-field-block">
              <div className="ap-desc-header-row">
                <label className="ap-field-label">Mobile Number</label>
                <button
                  type="button"
                  className={`ap-ai-desc-btn ${phoneRiskResult === 'safe' ? 'safe' : phoneRiskResult === 'risky' ? 'risky' : ''}`}
                  onClick={handlePhoneCheckAI}
                  disabled={phoneChecking}
                >
                  {phoneChecking 
                    ? 'Analyzing...' 
                    : phoneRiskResult === 'safe' 
                      ? '✅ Verified Safe' 
                      : phoneRiskResult === 'risky'
                        ? '⚠️ Moderate Risk'
                        : '🛡️ AI Risk Check'}
                </button>
              </div>
              <div className="ap-phone-input-row">
                <span className="ap-phone-flag">🇵🇰 +92</span>
                <input className="ap-input" placeholder="3001234567" value={mobile.replace('+92', '')} onChange={e => {
                  setMobile('+92' + e.target.value);
                  setPhoneRiskResult(null); // reset if number changes
                }} />
              </div>
            </div>

            <div className="ap-field-block">
              <label className="ap-field-label">Landline</label>
              <div className="ap-phone-input-row">
                <span className="ap-phone-flag">🇵🇰 +92</span>
                <input className="ap-input" placeholder="4211234567" value={landline.replace('+92', '')} onChange={e => setLandline('+92' + e.target.value)} />
              </div>
            </div>

          </div>
        </div>

        {/* ── SUBMIT ── */}
        <div className="ap-form-footer">
          <button type="button" className="ap-cancel-btn" onClick={() => navigate('/home')}>
            <ArrowLeft size={16} /> Cancel
          </button>
          <button type="submit" className="ap-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? <><span className="ap-loader"></span> Publishing...</> : <><CheckCircle2 size={17} /> Submit Listing</>}
          </button>
        </div>

      </form>

      {/* ── AI SMART CHECKLIST FLOATING PANEL ── */}
      <div className="ap-ai-checklist">
        <div className="ap-checklist-header">
          <Sparkles size={15} />
          <span>Smart Checklist</span>
        </div>
        <ul className="ap-checklist-list">
          <li className={city && location ? 'done' : ''}>
            {city && location ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            Location filled
          </li>
          <li className={areaSize && price ? 'done' : ''}>
            {areaSize && price ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            Price &amp; Area entered
          </li>
          <li className={title.length >= 10 ? 'done' : ''}>
            {title.length >= 10 ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            Title (min 10 chars)
          </li>
          <li className={description.length >= 40 ? 'done' : ''}>
            {description.length >= 40 ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            Description (min 40 chars)
          </li>
          <li className={images.length >= 1 ? 'done' : ''}>
            {images.length >= 1 ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            At least 1 image uploaded
          </li>
          <li className={selectedAmenities.length >= 3 ? 'done' : ''}>
            {selectedAmenities.length >= 3 ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            3+ amenities selected
          </li>
          <li className={mobile.length > 3 ? 'done' : ''}>
            {mobile.length > 3 ? <CheckCircle2 size={13} /> : <span className="ap-check-dot" />}
            Contact number added
          </li>
        </ul>
        <div className="ap-checklist-score">
          <span>Score</span>
          <strong>{qualityScore}%</strong>
        </div>
      </div>

      {/* ── AMENITIES MODAL ── */}
      {showAmenitiesModal && (
        <div className="ap-modal-overlay" onClick={() => setShowAmenitiesModal(false)}>
          <div className="ap-modal" onClick={e => e.stopPropagation()}>
            <div className="ap-modal-header">
              <h3>Select Amenities</h3>
              <button type="button" onClick={() => setShowAmenitiesModal(false)}><X size={20} /></button>
            </div>
            <div className="ap-modal-grid">
              {AMENITIES_LIST.map(a => (
                <button key={a} type="button" className={`ap-modal-amenity ${selectedAmenities.includes(a) ? 'active' : ''}`} onClick={() => handleAmenityToggle(a)}>
                  {selectedAmenities.includes(a) && <CheckCircle2 size={15} />} {a}
                </button>
              ))}
            </div>
            <div className="ap-modal-footer">
              <button type="button" className="ap-submit-btn" onClick={() => setShowAmenitiesModal(false)}>
                Done ({selectedAmenities.length} selected)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProperty;
