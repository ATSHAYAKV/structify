import React from 'react';
import Card from '../common/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * Productivity chart for dashboard
 */
const ProductivityChart = ({ data }) => {
  const defaultData = [
    { name: 'Mon', tasks: 0 },
    { name: 'Tue', tasks: 0 },
    { name: 'Wed', tasks: 0 },
    { name: 'Thu', tasks: 0 },
    { name: 'Fri', tasks: 0 },
    { name: 'Sat', tasks: 0 },
    { name: 'Sun', tasks: 0 },
  ];

  const chartData = data && data.length > 0 ? data : defaultData;
  const hasData = chartData.some(d => d.tasks > 0);

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Productivity</h3>
      
      {!hasData ? (
        <div className="text-center py-12">
          <span className="text-4xl block mb-3">📊</span>
          <p className="text-sm text-gray-500">No task data yet</p>
          <p className="text-xs text-gray-400 mt-1">Create tasks to see your productivity chart</p>
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12, fill: '#9ca3af' }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#9ca3af' }} 
                axisLine={false} 
                tickLine={false} 
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                  fontSize: '13px',
                }}
                formatter={(value) => [`${value} tasks`, 'Created']}
              />
              <Bar
                dataKey="tasks"
                fill="#8b5cf6"
                radius={[8, 8, 0, 0]}
                barSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default ProductivityChart;