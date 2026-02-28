import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ServiceCost } from '../../types';

interface ServiceCostChartProps {
  data: ServiceCost[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560'];

const ServiceCostChart: React.FC<ServiceCostChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          // FIX: Cast data to any[] to resolve a TypeScript error with recharts.
          data={data as any[]}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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
          formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name]}
        />
        <Legend wrapperStyle={{fontSize: "12px", color: '#4A5568'}} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default ServiceCostChart;