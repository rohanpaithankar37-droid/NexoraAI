import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const PredictionAccuracyChart = ({ data }) => {
  const defaultData = [
    { epoch: 'E1', baseline: 82, actual: 85 },
    { epoch: 'E2', baseline: 84, actual: 88 },
    { epoch: 'E3', baseline: 86, actual: 91 },
    { epoch: 'E4', baseline: 87, actual: 93 },
    { epoch: 'E5', baseline: 89, actual: 95 },
  ];

  const chartData = data && data.length > 0 ? data : defaultData;

  return (
    <div className="w-full h-full min-h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="epoch" stroke="#94A3B8" fontSize={10} tickLine={false} />
          <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
          />
          <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
          <Line type="monotone" dataKey="baseline" stroke="#64748B" strokeWidth={2} activeDot={{ r: 8 }} />
          <Line type="monotone" dataKey="actual" stroke="#10B981" strokeWidth={2} activeDot={{ r: 8 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PredictionAccuracyChart;
