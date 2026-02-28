import React from 'react';
import { NavLink } from 'react-router-dom';
import { DashboardIcon, LightbulbIcon, SettingsIcon, BellIcon, ServerIcon } from '../icons/IconComponents';

const Sidebar: React.FC = () => {
  const navLinkClasses = ({ isActive }: { isActive: boolean }): string => 
    `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 mb-1 ${
      isActive
        ? 'bg-blue-50 text-primary font-semibold'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">Cost Optimizer</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavLink to="/" className={navLinkClasses}>
          <DashboardIcon className="h-5 w-5 mr-3" />
          Dashboard
        </NavLink>
        <NavLink to="/instances" className={navLinkClasses}>
          <ServerIcon className="h-5 w-5 mr-3" />
          Instances
        </NavLink>
        <NavLink to="/optimizations" className={navLinkClasses}>
          <LightbulbIcon className="h-5 w-5 mr-3" />
          Optimizations
        </NavLink>
        <NavLink to="/billing-alerts" className={navLinkClasses}>
          <BellIcon className="h-5 w-5 mr-3" />
          Billing Alerts
        </NavLink>
        <NavLink to="/settings" className={navLinkClasses}>
          <SettingsIcon className="h-5 w-5 mr-3" />
          Settings
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;