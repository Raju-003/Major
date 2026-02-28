import React, { useState } from 'react';
import Card from '../components/ui/Card';
import { BellIcon } from '../components/icons/IconComponents';
import { createBillingAlert } from '../services/awsCostService';

const BillingAlerts: React.FC = () => {
  const [budget, setBudget] = useState<string>('100');
  const [email, setEmail] = useState<string>('user@example.com');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearMessages = () => {
    setSuccessMessage(null);
    setError(null);
  };

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBudget(e.target.value);
    clearMessages();
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    clearMessages();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const numericBudget = parseFloat(budget);
    if (isNaN(numericBudget) || numericBudget <= 0) {
      setError('Please enter a valid budget amount greater than zero.');
      return;
    }
    if (!email) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await createBillingAlert(numericBudget, email);
      setSuccessMessage(response.message);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while setting the alert.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Card title="Set Billing Alert" icon={<BellIcon />}>
        <p className="text-gray-600 mb-6">
          Create a budget to monitor your AWS costs. You'll receive an email notification
          if your spending is forecasted to exceed your budgeted amount.
        </p>

        {successMessage && (
            <div className="p-4 mb-4 text-sm text-green-700 bg-green-50 rounded-lg border border-green-200" role="alert">
              <span className="font-medium">Success!</span> {successMessage}
            </div>
        )}
        {error && (
            <div className="p-4 mb-4 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200" role="alert">
              <span className="font-medium">Error:</span> {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="budget" className="text-sm font-medium text-gray-700 block mb-2">
              Budget Amount (USD)
            </label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    $
                </div>
                <input
                    id="budget"
                    type="number"
                    value={budget}
                    onChange={handleBudgetChange}
                    disabled={loading}
                    className="w-full pl-7 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-primary focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 shadow-sm focus:outline-none"
                    placeholder="e.g., 500"
                    required
                    min="1"
                    step="any"
                />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700 block mb-2">
              Notification Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={handleEmailChange}
              disabled={loading}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 focus:ring-primary focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 shadow-sm focus:outline-none"
              placeholder="your.email@example.com"
              required
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-blue-600 transition-colors flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
            >
              <BellIcon className="h-4 w-4 mr-2" />
              {loading ? 'Setting Alert...' : 'Set Alert'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default BillingAlerts;