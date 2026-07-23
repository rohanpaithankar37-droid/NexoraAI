import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const segmentColors = {
  "Premium Customers": "#6366F1",
  "Regular Customers": "#3B82F6",
  "Low Value Customers": "#EC4899"
};

const ClusterScatterPlot = ({ points = [] }) => {
  if (!points || points.length === 0) {
    return <div className="h-64 flex items-center justify-center text-slate-500 text-sm">No segmentation points available</div>;
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis type="number" dataKey="x" name="Spend" stroke="#94A3B8" fontSize={11} unit="$" />
          <YAxis type="number" dataKey="y" name="Frequency / Age" stroke="#94A3B8" fontSize={11} />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', borderRadius: '8px', color: '#F8FAFC' }}
            formatter={(val, name, item) => [val, name]}
          />
          <Scatter name="Customers" data={points} fill="#8884d8">
            {points.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={segmentColors[entry.segment] || "#8884d8"} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ClusterScatterPlot;
