import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import DailyCostChart from '../components/charts/DailyCostChart';
import ServiceCostPieChart from '../components/ServiceCostPieChart';
import FreeTierUsageComponent from '../components/FreeTierUsage';
import { 
  getWeeklyCost, 
  getEc2UsageSummary,
  getS3UsageSummary,
  getFreeTierUsage
} from '../services/awsCostService';
import { 
  DailyCost, 
  Ec2UsageSummary,
  S3UsageSummary,
  FreeTierUsage
} from '../types';
import { DollarSignIcon, GiftIcon, ServerIcon, DatabaseIcon, RefreshIcon } from '../components/icons/IconComponents';

const Dashboard: React.FC = () => {
  const [dailyCost, setDailyCost] = useState<DailyCost[]>([]);
  const [ec2Summary, setEc2Summary] = useState<Ec2UsageSummary | null>(null);
  const [s3Summary, setS3Summary] = useState<S3UsageSummary | null>(null);
  const [freeTierUsage, setFreeTierUsage] = useState<FreeTierUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [daily, ec2, s3, freeTier] = await Promise.all([
        getWeeklyCost(),
        getEc2UsageSummary(),
        getS3UsageSummary(),
        getFreeTierUsage(),
      ]);
      setDailyCost(daily);
      setEc2Summary(ec2);
      setS3Summary(s3);
      setFreeTierUsage(freeTier);
    } catch (error: any) {
      console.error("Failed to fetch dashboard data:", error);
      setError(error.message || 'Failed to fetch data. Ensure the backend is running and AWS credentials in .env are correct.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading && !ec2Summary) {
    return <div className="flex justify-center items-center h-full"><div className="text-xl text-gray-600">Loading Dashboard...</div></div>;
  }
  
  if (error) {
    return (
        <div className="flex justify-center items-center h-full">
            <div className="text-center p-6 bg-white border border-red-200 rounded-lg shadow-sm max-w-lg">
                <h2 className="text-2xl text-red-600 mb-4">Error Fetching Data</h2>
                <p className="text-gray-700">{error}</p>
                <p className="text-gray-500 mt-2 text-sm">Please check your terminal, ensure the backend server is running, and verify the AWS credentials in the `backend/.env` file.</p>
            </div>
        </div>
    );
  }
  
  const storageInKb = (s3Summary?.total_storage_kb ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

  const total90DayCreditsUsed = freeTierUsage?.total_credits_used ?? 0;

  const getCurrentMonthCredits = () => {
      if (!freeTierUsage?.monthly_breakdown) return 0;
      const now = new Date();
      // Backend month is `YYYY-MM-DD`, so we match `YYYY-MM`
      const currentYearMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
      const currentMonthData = freeTierUsage.monthly_breakdown.find(item => 
          item.month.startsWith(currentYearMonth)
      );
      return currentMonthData?.credits_used ?? 0;
  };

  const currentMonthCreditsUsed = getCurrentMonthCredits();
  const currentMonthName = new Date().toLocaleString('default', { month: 'long' });

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
        >
          <RefreshIcon className={`h-5 w-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>
      
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Current Monthly Cost" icon={<DollarSignIcon />}>
          <p className="text-3xl font-bold text-gray-900">${currentMonthCreditsUsed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-sm text-gray-500">Credits used in {currentMonthName}</p>
        </Card>
        <Card title="AWS Credits Used" icon={<GiftIcon />}>
          <p className="text-3xl font-bold text-gray-900">${total90DayCreditsUsed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-sm text-gray-500">Total used in last 90 days</p>
        </Card>
        <div
          className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          onClick={() => navigate('/instances')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && navigate('/instances')}
          aria-label={`View details for ${ec2Summary?.total_running_instances} running EC2 instances`}
        >
            <Card title="Running EC2 Instances" icon={<ServerIcon />}>
                <p className="text-3xl font-bold text-gray-900">{ec2Summary?.total_running_instances ?? 0}</p>
                <p className="text-sm text-gray-500">Total active instances</p>
            </Card>
        </div>
         <Card title="S3 Total Storage (KB)" icon={<DatabaseIcon />}>
          <p className="text-3xl font-bold text-gray-900">{storageInKb}</p>
          <p className="text-sm text-gray-500">Across {s3Summary?.total_buckets ?? 0} buckets</p>
        </Card>
      </div>

      {/* Service Cost and Free Tier */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ServiceCostPieChart />
        <FreeTierUsageComponent />
      </div>

      {/* Daily Cost Chart */}
      <div className="grid grid-cols-1 gap-6">
        <Card title="Daily Cost (Last 7 Days)">
          <DailyCostChart data={dailyCost} />
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;