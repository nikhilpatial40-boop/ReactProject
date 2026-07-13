import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSpinner } from 'react-icons/fa';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await axios.get('http://localhost:5000/reports/data');
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch reports data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-full"><FaSpinner className="animate-spin text-4xl text-purple-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Reports</h1>
        <p className="text-gray-500 mt-1">Analytics and performance metrics.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a]">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Total Revenue</h3>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{data?.revenue}</p>
          <p className="text-sm text-green-500 mt-2 font-medium">{data?.revenueGrowth}</p>
        </div>
        <div className="bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a]">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Active Projects</h3>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{data?.activeProjects}</p>
          <p className="text-sm text-green-500 mt-2 font-medium">{data?.projectsGrowth}</p>
        </div>
        <div className="bg-white dark:bg-[#1f2028] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a]">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Client Satisfaction</h3>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{data?.satisfaction}</p>
          <p className="text-sm text-gray-500 mt-2 font-medium">{data?.satisfactionSubtext}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Revenue Chart */}
        <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-6">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-6">Revenue Over Time</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} tickFormatter={(val) => `$${val}`} />
                <RechartsTooltip 
                  cursor={{ fill: '#8b5cf6', opacity: 0.1 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status & Industry Distribution Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Task Status */}
          <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-6 flex flex-col items-center">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2 w-full text-left">Task Status</h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.taskStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data?.taskStatusData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Industry Dist */}
          <div className="bg-white dark:bg-[#1f2028] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2e303a] p-6 flex flex-col items-center">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2 w-full text-left">Client Industries</h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.industryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {data?.industryData?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Reports;
