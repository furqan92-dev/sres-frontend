import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const GoogleCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    const userStr = params.get('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        navigate('/home');
      } catch (error) {
        console.error("Error parsing user data:", error);
        navigate('/login?error=Authentication failed');
      }
    } else {
      navigate('/login?error=Missing token or user data');
    }
  }, [location, navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontFamily: 'Outfit, sans-serif',
      background: '#f8fafc'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ color: '#0f172a' }}>Authenticating...</h2>
        <p style={{ color: '#64748b' }}>Please wait while we log you in.</p>
      </div>
    </div>
  );
};

export default GoogleCallback;
