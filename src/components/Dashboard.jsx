import React, { useEffect, useState } from 'react';
import { Users, Car } from 'lucide-react';
import ApiService from '../hook/ApiService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalDrivers: 0,
    totalActiveDrivers: 0
  });
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("adminToken");

  const fetchDashboardData = async () => {
    try {

      const response = await ApiService.get("/v1/users/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      if (!response.success) {
        alert(response.message || "Failed to fetch dashboard data");
        return;
      }

      // Extract data from response
      const { totalDrivers, totalActiveDrivers } = response.data;
      setStats({ totalDrivers, totalActiveDrivers });
    } catch (error) {
      console.error("Dashboard API Error:", error);
      alert("Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96 text-xl font-semibold">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Total Drivers Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Total Drivers</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalDrivers}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Active Drivers Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Active Drivers</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalActiveDrivers}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <Car className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Optional: You can add more sections here when backend provides additional data */}
      {stats.totalDrivers > 0 && (
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Driver Statistics</h3>
          <p className="text-slate-600">
            Active rate:{' '}
            <span className="font-medium">
              {Math.round((stats.totalActiveDrivers / stats.totalDrivers) * 100)}%
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;