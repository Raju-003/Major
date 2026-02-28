import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { LogoutIcon, UserCircleIcon } from '../icons/IconComponents';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const getTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard Overview';
      case '/instances':
        return 'EC2 Instances';
      case '/optimizations':
        return 'Cost Optimizations';
      case '/billing-alerts':
        return 'Billing Alerts';
      case '/settings':
        return 'Application Settings';
      default:
        return 'AWS Cost Dashboard';
    }
  };

  const handleLogout = () => {
    logout(() => navigate('/login'));
  };

  return (
    <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-gray-800">{getTitle()}</h1>
      <div className="flex items-center">
        <button 
          onClick={handleLogout}
          className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg"
        >
          <UserCircleIcon className="h-6 w-6 mr-2" />
          <span>user@example.com</span>
          <LogoutIcon className="h-5 w-5 ml-4" />
        </button>
      </div>
    </header>
  );
};

export default Header;