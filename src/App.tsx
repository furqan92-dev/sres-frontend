import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Signup from './pages/Signup';
import Login from './pages/Login';
import ForgetPassword from './pages/ForgetPassword';
import Home from './pages/Home';
import GoogleCallback from './pages/GoogleCallback';
import ChangePassword from './pages/ChangePassword';
import Pricing from './pages/Pricing';
import Checkout from './pages/Checkout';
import AddProperty from './pages/AddProperty';
import ExploreProperties from './pages/ExploreProperties';
import AiEstimator from './pages/AiEstimator';
import Account from './pages/Account';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgetPassword />} />
        <Route path="/auth/callback" element={<GoogleCallback />} />

        <Route element={<PrivateRoute />}>
          <Route path="/home" element={<Home />} />
          <Route path="/account" element={<Account />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/add-property" element={<AddProperty />} />
          <Route path="/properties" element={<ExploreProperties />} />
          <Route path="/ai-estimator" element={<AiEstimator />} />
        </Route>

        <Route path="/pricing" element={<Pricing />} />
      </Routes>
    </Router>
  );
}

export default App;
