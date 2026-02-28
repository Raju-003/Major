import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DailyCost } from '../../types';

interface DailyCostChartProps {
  data: DailyCost[];
}

const DailyCostChart: React.FC<DailyCostChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="date" stroke="#718096" tick={{ fontSize: 12 }} />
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
          formatter={(value: number) => [`$${value.toFixed(2)}`, 'Cost']}
        />
        <Legend wrapperStyle={{fontSize: "14px"}} />
        <Line type="monotone" dataKey="cost" stroke="#007BFF" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Daily Cost (USD)" />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default DailyCostChart;