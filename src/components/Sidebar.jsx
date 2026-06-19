import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  CreditCard, 
  Car, 
  BarChart3, 
  Bell,
  ChevronRight
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'verification', label: 'Driver Verification', icon: UserCheck },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'plan', label: 'Plan Monitoring', icon: Car },
    // { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    // { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="fixed left-0 top-0 w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white h-screen shadow-2xl z-50">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-teal-500 rounded-lg flex items-center justify-center">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">E-Taxi</h2>
            <p className="text-slate-400 text-sm">Admin Panel</p>
          </div>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg' 
                    : 'hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && (
                  <ChevronRight className="w-4 h-4 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;