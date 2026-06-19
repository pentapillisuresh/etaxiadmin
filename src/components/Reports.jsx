import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Car, 
  Star, 
  Download, 
  Calendar,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon
} from 'lucide-react';

const Reports = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [activeChart, setActiveChart] = useState('revenue');

  const monthlyData = [
    { month: 'Jan', revenue: 125000, rides: 1250, drivers: 180, riders: 850 },
    { month: 'Feb', revenue: 145000, rides: 1400, drivers: 195, riders: 920 },
    { month: 'Mar', revenue: 135000, rides: 1350, drivers: 188, riders: 880 },
    { month: 'Apr', revenue: 165000, rides: 1600, drivers: 210, riders: 1050 },
    { month: 'May', revenue: 185000, rides: 1850, drivers: 225, riders: 1200 },
    { month: 'Jun', revenue: 195000, rides: 1950, drivers: 240, riders: 1350 },
  ];

  const weeklyData = [
    { week: 'Week 1', revenue: 45000, rides: 450, cancellations: 35 },
    { week: 'Week 2', revenue: 52000, rides: 520, cancellations: 42 },
    { week: 'Week 3', revenue: 48000, rides: 480, cancellations: 38 },
    { week: 'Week 4', revenue: 50000, rides: 500, cancellations: 40 },
  ];

  const rideStatusData = [
    { name: 'Completed', value: 85, fill: '#10B981' },
    { name: 'Cancelled', value: 12, fill: '#EF4444' },
    { name: 'Ongoing', value: 3, fill: '#3B82F6' },
  ];

  const driverRatingData = [
    { rating: '5 Star', count: 45 },
    { rating: '4 Star', count: 38 },
    { rating: '3 Star', count: 12 },
    { rating: '2 Star', count: 4 },
    { rating: '1 Star', count: 1 },
  ];

  const topDriversData = [
    { name: 'John Doe', rides: 156, rating: 4.9, revenue: 18500 },
    { name: 'Jane Smith', rides: 142, rating: 4.8, revenue: 17200 },
    { name: 'Mike Johnson', rides: 128, rating: 4.7, revenue: 15800 },
    { name: 'Sarah Wilson', rides: 118, rating: 4.8, revenue: 14500 },
    { name: 'David Brown', rides: 109, rating: 4.6, revenue: 13200 },
  ];

  const kpiData = [
    { 
      title: 'Total Revenue', 
      value: '₹1,95,000', 
      change: '+12.5%', 
      trend: 'up',
      icon: DollarSign,
      color: 'from-green-500 to-green-600'
    },
    { 
      title: 'Total Rides', 
      value: '1,950', 
      change: '+8.2%', 
      trend: 'up',
      icon: Car,
      color: 'from-blue-500 to-blue-600'
    },
    { 
      title: 'Active Drivers', 
      value: '240', 
      change: '+6.7%', 
      trend: 'up',
      icon: Users,
      color: 'from-purple-500 to-purple-600'
    },
    { 
      title: 'Average Rating', 
      value: '4.7', 
      change: '+0.2', 
      trend: 'up',
      icon: Star,
      color: 'from-yellow-500 to-yellow-600'
    },
  ];

  const periods = [
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'yearly', label: 'Yearly' },
  ];

  const chartTypes = [
    { id: 'revenue', label: 'Revenue', icon: BarChart3 },
    { id: 'rides', label: 'Rides', icon: LineChartIcon },
    { id: 'status', label: 'Status', icon: PieChartIcon },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Reports & Analytics</h2>
        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select 
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            >
              {periods.map(period => (
                <option key={period.id} value={period.id}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          const TrendIcon = kpi.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <div key={index} className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${kpi.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className={`flex items-center space-x-1 ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  <TrendIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">{kpi.change}</span>
                </div>
              </div>
              <div>
                <p className="text-slate-600 text-sm font-medium">{kpi.title}</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart Controls */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
        {chartTypes.map((chart) => {
          const Icon = chart.icon;
          return (
            <button
              key={chart.id}
              onClick={() => setActiveChart(chart.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeChart === chart.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{chart.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Primary Chart */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {activeChart === 'revenue' ? 'Revenue Trends' : 
             activeChart === 'rides' ? 'Ride Analytics' : 
             'Ride Status Distribution'}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            {activeChart === 'revenue' ? (
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : activeChart === 'rides' ? (
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="rides" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            ) : (
              <PieChart>
                <Pie
                  data={rideStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {rideStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Driver Rating Distribution */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Driver Rating Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={driverRatingData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" stroke="#64748B" />
              <YAxis dataKey="rating" type="category" stroke="#64748B" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }} 
              />
              <Bar dataKey="count" fill="#F59E0B" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performers and Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Drivers */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Top Performing Drivers</h3>
          <div className="space-y-3">
            {topDriversData.map((driver, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                    index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                    index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-500' :
                    'bg-gradient-to-r from-blue-400 to-blue-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{driver.name}</p>
                    <div className="flex items-center space-x-2 text-sm text-slate-600">
                      <span>{driver.rides} rides</span>
                      <span>•</span>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        <span>{driver.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-800">₹{driver.revenue.toLocaleString()}</p>
                  <p className="text-xs text-slate-500">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Performance */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Weekly Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="week" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }} 
              />
              <Line 
                type="monotone" 
                dataKey="rides" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Rides"
              />
              <Line 
                type="monotone" 
                dataKey="cancellations" 
                stroke="#EF4444" 
                strokeWidth={2}
                name="Cancellations"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Summary Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">94.2%</div>
            <div className="text-sm text-slate-600">Ride Completion Rate</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">4.7</div>
            <div className="text-sm text-slate-600">Average Driver Rating</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">23 min</div>
            <div className="text-sm text-slate-600">Average Ride Duration</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;