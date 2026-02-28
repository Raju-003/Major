import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { getServiceUsageData } from '../services/awsCostService';
import { ServiceUsageData } from '../types';
import Card from './ui/Card';
import { TrendingUpIcon } from './icons/IconComponents';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560'];

const ServiceCostPieChart: React.FC = () => {
    const [data, setData] = useState<ServiceUsageData[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                const serviceData = await getServiceUsageData();
                setData(serviceData);
            } catch (err: any) {
                console.error("Error fetching service cost data:", err);
                setError(err.message || "Failed to fetch data.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <Card title="AWS Service Usage Distribution" icon={<TrendingUpIcon />}>
                <div className="text-center p-6 h-80 flex items-center justify-center">
                    <p className="text-gray-500">Loading Chart...</p>
                </div>
            </Card>
        );
    }
    
    if (error || !data || data.length === 0) {
        return (
            <Card title="AWS Service Usage Distribution" icon={<TrendingUpIcon />}>
                <div className="text-center p-6 h-80 flex items-center justify-center text-red-500">
                    <div>
                        <p>Unable to fetch service usage data.</p>
                        {error && <p className="text-sm mt-2">{error}</p>}
                    </div>
                </div>
            </Card>
        );
    }

    // Sort data for consistent color mapping and list order
    const sortedData = [...data].sort((a, b) => b.total_usage - a.total_usage);

    return (
        <Card title="AWS Service Usage Distribution" icon={<TrendingUpIcon />}>
            <div className="flex flex-col lg:flex-row gap-6 items-center min-h-[320px]">
                {/* Chart */}
                <div className="w-full lg:w-1/2 h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                // FIX: Cast data to any[] to resolve a TypeScript error with recharts.
                                data={sortedData as any[]}
                                dataKey="total_usage"
                                nameKey="service"
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={110}
                                paddingAngle={3}
                                minAngle={5}
                            >
                                {sortedData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#FFFFFF',
                                    borderColor: '#E2E8F0',
                                    borderRadius: '0.5rem',
                                    color: '#1A202C',
                                     boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                                }}
                                itemStyle={{ color: '#1A202C' }}
                                formatter={(value: number, name: string) => [`${(value ?? 0).toFixed(2)} units`, name]}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                {/* Custom Legend / Breakdown List */}
                <div className="w-full lg:w-1/2 self-stretch">
                    <h3 className="text-md font-semibold text-gray-700 mb-3">Service Usage Breakdown</h3>
                    <ul className="space-y-2 text-sm max-h-72 overflow-y-auto pr-2">
                        {sortedData.map((d, index) => (
                        <li key={d.service} className="flex justify-between items-center bg-gray-50 p-2 rounded-md border border-gray-100">
                            <div className="flex items-center truncate mr-4">
                                <span 
                                    className="w-3 h-3 rounded-full mr-3 flex-shrink-0"
                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                ></span>
                                <span className="text-gray-700 truncate" title={d.service}>{d.service}</span>
                            </div>
                            <span className="font-mono text-blue-600 flex-shrink-0">
                                {(d.total_usage ?? 0).toFixed(2)} units
                            </span>
                        </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Card>
    );
};

export default ServiceCostPieChart;