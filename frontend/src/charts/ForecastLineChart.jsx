import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ForecastLineChart = ({ historical = [], predictions = [] }) => {
  // Combine historical and predictions for line chart
  const combined = [
    ...historical.map(h => ({ date: h.date, Historical: h.value, Forecast: null })),
    ...predictions.map(p => ({ date: p.date, Historical: null, Forecast: p.predicted_value }))
  ];

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={combined} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
          <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}`} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
            formatter={(val) => val !== null ? [`$${val.toLocaleString()}`] : null}
          />
          <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
          <Line type="monotone" dataKey="Historical" stroke="#6366F1" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="Forecast" stroke="#10B981" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ForecastLineChart;
