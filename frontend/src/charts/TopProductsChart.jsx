import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TopProductsChart = ({ data }) => {
  const defaultData = [
    { name: 'Electronics', sales: 4200 },
    { name: 'Apparel', sales: 3100 },
    { name: 'Grocery', sales: 2400 },
    { name: 'Toys', sales: 1800 },
    { name: 'Books', sales: 1200 },
  ];

  const chartData = data && data.length > 0 ? data : defaultData;

  return (
    <div className="w-full h-full min-h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
          <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} />
          <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
          />
          <Bar dataKey="sales" fill="#EC4899" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopProductsChart;
