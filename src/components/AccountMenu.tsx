import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import './AccountMenu.css';

const AccountMenu = ({ email }: { email: string }) => {
  const navigate = useNavigate();

  return (
    <div className="account-menu-wrapper">
      <button type="button" className="account-menu-trigger">
        <span>{email}</span>
        <ChevronDown size={16} />
      </button>
      <div className="account-menu-dropdown">
        <button type="button" className="dropdown-item" onClick={() => navigate('/account')}>
          My Account
        </button>
        <button type="button" className="dropdown-item" onClick={() => navigate('/login')}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default AccountMenu;
