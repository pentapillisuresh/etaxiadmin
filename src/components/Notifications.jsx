import React, { useState } from 'react';
import { 
  Bell, 
  Send, 
  Users, 
  User, 
  MessageSquare, 
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Plus,
  Filter,
  Search
} from 'lucide-react';

const Notifications = () => {
  const [activeTab, setActiveTab] = useState('compose');
  const [notificationData, setNotificationData] = useState({
    title: '',
    message: '',
    recipient: 'all',
    priority: 'medium',
    scheduled: false,
    scheduleDate: '',
    scheduleTime: ''
  });

  const [searchTerm, setSearchTerm] = useState('');

  const templates = [
    {
      id: 1,
      name: 'Payment Reminder',
      title: 'Payment Due Reminder',
      message: 'Your daily subscription payment of ₹100 is due. Please complete the payment to continue using the app.',
      category: 'payment'
    },
    {
      id: 2,
      name: 'Document Expiry',
      title: 'Document Expiry Notice',
      message: 'Your driving license is expiring soon. Please update your documents to avoid service interruption.',
      category: 'verification'
    },
    {
      id: 3,
      name: 'Welcome Message',
      title: 'Welcome to E-Taxi',
      message: 'Welcome to our platform! Start earning by accepting ride requests in your area.',
      category: 'welcome'
    },
    {
      id: 4,
      name: 'Ride Promotion',
      title: 'Earn More Today',
      message: 'Complete 10 rides today and earn a bonus of ₹500! Limited time offer.',
      category: 'promotion'
    }
  ];

  const notificationHistory = [
    {
      id: 1,
      title: 'Payment Reminder',
      message: 'Daily payment reminder sent to all drivers',
      recipient: 'All Drivers',
      sentDate: '2024-01-20 09:00:00',
      status: 'sent',
      recipients: 240,
      opened: 186,
      clicked: 45
    },
    {
      id: 2,
      title: 'System Maintenance',
      message: 'App will be under maintenance for 2 hours tonight',
      recipient: 'All Users',
      sentDate: '2024-01-19 18:00:00',
      status: 'sent',
      recipients: 1892,
      opened: 1654,
      clicked: 234
    },
    {
      id: 3,
      title: 'Document Verification',
      message: 'Please update your expired documents',
      recipient: 'Specific Drivers',
      sentDate: '2024-01-19 14:30:00',
      status: 'sent',
      recipients: 15,
      opened: 12,
      clicked: 8
    },
    {
      id: 4,
      title: 'New Feature Launch',
      message: 'Check out our new in-app navigation feature',
      recipient: 'All Drivers',
      sentDate: '2024-01-18 16:00:00',
      status: 'sent',
      recipients: 240,
      opened: 198,
      clicked: 87
    }
  ];

  const stats = [
    { title: 'Total Sent', value: '1,247', icon: Send, color: 'from-blue-500 to-blue-600' },
    { title: 'Delivered', value: '1,198', icon: CheckCircle, color: 'from-green-500 to-green-600' },
    { title: 'Opened', value: '892', icon: Eye, color: 'from-purple-500 to-purple-600' },
    { title: 'Clicked', value: '234', icon: MessageSquare, color: 'from-orange-500 to-orange-600' }
  ];

  const tabs = [
    { id: 'compose', label: 'Compose', icon: Plus },
    { id: 'templates', label: 'Templates', icon: Edit },
    { id: 'history', label: 'History', icon: Clock },
    { id: 'analytics', label: 'Analytics', icon: Eye }
  ];

  const handleSendNotification = () => {
    if (!notificationData.title || !notificationData.message) {
      alert('Please fill in all required fields');
      return;
    }

    // Here you would typically send the notification via API
    console.log('Sending notification:', notificationData);
    
    // Reset form
    setNotificationData({
      title: '',
      message: '',
      recipient: 'all',
      priority: 'medium',
      scheduled: false,
      scheduleDate: '',
      scheduleTime: ''
    });
    
    alert('Notification sent successfully!');
  };

  const useTemplate = (template) => {
    setNotificationData({
      ...notificationData,
      title: template.title,
      message: template.message
    });
    setActiveTab('compose');
  };

  const filteredHistory = notificationHistory.filter(notification =>
    notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    notification.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Notifications</h2>
        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/20">
        {activeTab === 'compose' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800">Compose Notification</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={notificationData.title}
                    onChange={(e) => setNotificationData({...notificationData, title: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    placeholder="Enter notification title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Recipients <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={notificationData.recipient}
                    onChange={(e) => setNotificationData({...notificationData, recipient: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  >
                    <option value="all">All Users</option>
                    <option value="drivers">All Drivers</option>
                    <option value="riders">All Riders</option>
                    <option value="active">Active Users Only</option>
                    <option value="inactive">Inactive Users Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                  <select
                    value={notificationData.priority}
                    onChange={(e) => setNotificationData({...notificationData, priority: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={notificationData.scheduled}
                      onChange={(e) => setNotificationData({...notificationData, scheduled: e.target.checked})}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700">Schedule for later</span>
                  </label>
                </div>

                {notificationData.scheduled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
                      <input
                        type="date"
                        value={notificationData.scheduleDate}
                        onChange={(e) => setNotificationData({...notificationData, scheduleDate: e.target.value})}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Time</label>
                      <input
                        type="time"
                        value={notificationData.scheduleTime}
                        onChange={(e) => setNotificationData({...notificationData, scheduleTime: e.target.value})}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={notificationData.message}
                    onChange={(e) => setNotificationData({...notificationData, message: e.target.value})}
                    rows={8}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    placeholder="Enter your notification message..."
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {notificationData.message.length}/500 characters
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg">
                  <h4 className="font-medium text-slate-800 mb-2">Preview</h4>
                  <div className="bg-white p-3 rounded border">
                    <div className="font-medium text-slate-800">
                      {notificationData.title || 'Notification Title'}
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      {notificationData.message || 'Your notification message will appear here...'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setNotificationData({
                  title: '',
                  message: '',
                  recipient: 'all',
                  priority: 'medium',
                  scheduled: false,
                  scheduleDate: '',
                  scheduleTime: ''
                })}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={handleSendNotification}
                className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{notificationData.scheduled ? 'Schedule' : 'Send'} Notification</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800">Message Templates</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {templates.map((template) => (
                <div key={template.id} className="bg-slate-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-slate-800">{template.name}</h4>
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                      {template.category}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 mb-3">
                    <div className="font-medium">{template.title}</div>
                    <div className="mt-1">{template.message}</div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => useTemplate(template)}
                      className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition-colors"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Use Template</span>
                    </button>
                    <button className="flex items-center space-x-1 px-3 py-1 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300 transition-colors">
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800">Notification History</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Recipients
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Sent Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Stats
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredHistory.map((notification) => (
                    <tr key={notification.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">{notification.title}</div>
                        <div className="text-sm text-slate-500 truncate max-w-xs">{notification.message}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">{notification.recipient}</div>
                        <div className="text-sm text-slate-500">{notification.recipients} users</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {notification.sentDate}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-900">
                          <div>Opened: {notification.opened}</div>
                          <div>Clicked: {notification.clicked}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {notification.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button className="text-blue-600 hover:text-blue-900 p-1 rounded">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900 p-1 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-800">Notification Analytics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-slate-50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-2">Delivery Rate</h4>
                <div className="text-2xl font-bold text-green-600">96.1%</div>
                <p className="text-sm text-slate-600">1,198 of 1,247 delivered</p>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-2">Open Rate</h4>
                <div className="text-2xl font-bold text-blue-600">74.5%</div>
                <p className="text-sm text-slate-600">892 of 1,198 opened</p>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-2">Click Rate</h4>
                <div className="text-2xl font-bold text-purple-600">26.2%</div>
                <p className="text-sm text-slate-600">234 of 892 clicked</p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg">
              <h4 className="font-medium text-slate-800 mb-4">Best Performing Categories</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Payment Reminders</span>
                  <span className="text-sm font-medium text-slate-800">82% open rate</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Promotional Offers</span>
                  <span className="text-sm font-medium text-slate-800">68% open rate</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">System Updates</span>
                  <span className="text-sm font-medium text-slate-800">91% open rate</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;