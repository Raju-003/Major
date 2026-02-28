import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getFreeTierUsage } from '../services/awsCostService';
import { FreeTierUsage as FreeTierDataType } from '../types';
import Card from './ui/Card';
import { GiftIcon } from './icons/IconComponents';

const FreeTierUsage: React.FC = () => {
  const [data, setData] = useState<FreeTierDataType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const freeTierData = await getFreeTierUsage();
        setData(freeTierData);
      } catch (err: any) {
        console.error("Error fetching free tier data:", err);
        setError(err.message || "Failed to fetch free tier data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
        <Card title="AWS Free Tier Credits Usage" icon={<GiftIcon />}>
            <div className="text-center p-6 h-72 flex items-center justify-center">
                <p className="text-gray-500">Loading Free Tier Usage...</p>
            </div>
        </Card>
    );
  }

  if (error || !data) {
    return (
        <Card title="AWS Free Tier Credits Usage" icon={<GiftIcon />}>
            <div className="text-center p-6 h-72 flex items-center justify-center text-red-500">
                <div>
                    <p>Unable to fetch Free Tier data.</p>
                    {error && <p className="text-sm mt-2">{error}</p>}
                </div>
            </div>
        </Card>
    );
  }
  
  const formattedData = data.monthly_breakdown.map(item => ({
    ...item,
    month: new Date(item.month + 'T00:00:00Z').toLocaleString('default', { month: 'short', timeZone: 'UTC' })
  }));

  return (
    <Card title="AWS Free Tier Credits Usage" icon={<GiftIcon />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Credit Summary */}
            <div className="text-center">
                <p className="text-gray-500 text-sm mb-2">Total Credits Used (Last 90 Days)</p>
                <p className="text-4xl font-bold text-primary">
                    ${(data.total_credits_used ?? 0).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-1">{data.currency}</p>
            </div>

            {/* Monthly Breakdown Chart */}
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={formattedData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" stroke="#718096" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#718096" tick={{ fontSize: 12 }} tickFormatter={(value) => `$${value}`} />
                    <Tooltip
                        contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '0.5rem',
                         color: '#1A202C',
                         boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                        }}
                        itemStyle={{ color: '#1A202C' }}
                        labelStyle={{ color: '#4A5568' }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, 'Credits Used']}
                    />
                    <Bar dataKey="credits_used" fill="#007BFF" name="Credits Used" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    </Card>
  );
};

export default FreeTierUsage;