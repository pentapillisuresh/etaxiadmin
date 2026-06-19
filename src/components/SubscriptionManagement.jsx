import React, { useState, useEffect } from 'react';
import { CreditCard, Calendar, DollarSign, TrendingUp, AlertTriangle, CheckCircle, XCircle, Clock, Search, Download, Eye, Edit, Trash2, X, RefreshCw } from 'lucide-react';
import ApiService from '../hook/ApiService';

const SubscriptionManagement = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1
  });

  const token = localStorage.getItem('adminToken');

  // Fetch subscriptions from API
  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const statusParam = activeTab === 'all' ? '' : activeTab;
      const response = await ApiService.get(`/v1/subscriptions/admin/all?page=1&limit=5&status=${statusParam}`, {
        params: {
          page: pagination.page,
          limit: pagination.limit,
          status: statusParam
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log("rrr::", response)
      if (response.success) {
        setSubscriptions(response.data.subscriptions || []);
        setPagination({
          page: response.page || pagination.page,
          limit: response.limit || pagination.limit,
          total: response.total || 0,
          totalPages: response.totalPages || 1
        });
      } else {
        alert(response.message || 'Failed to fetch subscriptions');
      }
    } catch (error) {
      console.error('Fetch subscriptions error:', error);
      alert('Unable to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [pagination.page, activeTab]);

  // Cancel subscription
  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }
    try {
      setLoading(true);
      const response = await ApiService.post(
        `/v1/subscriptions/${selectedSubscription._id}/cancel`,
        { reason: cancelReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.success || response._id) {
        alert('Subscription cancelled successfully');
        setCancelModalOpen(false);
        setCancelReason('');
        setSelectedSubscription(null);
        fetchSubscriptions(); // refresh list
      } else {
        alert(response.message || 'Cancellation failed');
      }
    } catch (error) {
      console.error('Cancel error:', error);
      alert('Unable to cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  // Export to CSV (based on filtered subscriptions)
  const exportCSV = () => {
    const dataToExport = filteredSubscriptions;
    if (dataToExport.length === 0) {
      alert('No subscriptions to export');
      return;
    }
    const headers = [
      'Driver Name',
      'Phone',
      'Plan Name',
      'Amount',
      'Status',
      'Start Date',
      'Expiry Date',
      'Auto Renew'
    ];
    const rows = dataToExport.map((sub) => [
      sub.userId?.fullName || sub.userId?.phoneNumber || 'N/A',
      `${sub.userId?.countryCode || ''} ${sub.userId?.phoneNumber || ''}`,
      sub.planId?.name || 'N/A',
      sub.amount,
      sub.status,
      sub.startDate ? new Date(sub.startDate).toLocaleDateString() : 'N/A',
      sub.expiryDate ? new Date(sub.expiryDate).toLocaleDateString() : 'N/A',
      sub.autoRenew ? 'Yes' : 'No'
    ]);
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscriptions_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filtering by search (client-side)
  const filteredSubscriptions = subscriptions.filter((sub) => {
    const driverName = sub.userId?.fullName || '';
    const phone = sub.userId?.phoneNumber || '';
    const planName = sub.planId?.name || '';
    const searchLower = searchTerm.toLowerCase();
    return (
      driverName.toLowerCase().includes(searchLower) ||
      phone.includes(searchTerm) ||
      planName.toLowerCase().includes(searchLower)
    );
  });

  // Stats
  const stats = [
    {
      title: 'Active Subscriptions',
      value: subscriptions.filter(s => s.status === 'active').length,
      icon: CheckCircle,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Expired Subscriptions',
      value: subscriptions.filter(s => s.status === 'expired').length,
      icon: XCircle,
      color: 'from-red-500 to-red-600'
    },
    {
      title: 'Cancelled Subscriptions',
      value: subscriptions.filter(s => s.status === 'cancelled').length,
      icon: AlertTriangle,
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      title: 'Total Revenue', 
      value: `₹${subscriptions
        .filter(s => s.status === "active")
        .reduce((sum, s) => sum + Number(s.amount || 0), 0)
        .toLocaleString("en-IN")}`,
      icon: DollarSign,
      color: 'from-purple-500 to-purple-600'
    }
  ];

  const tabs = [
    { id: 'all', label: 'All', count: subscriptions.length },
    { id: 'active', label: 'Active', count: subscriptions.filter(s => s.status === 'active').length },
    { id: 'expired', label: 'Expired', count: subscriptions.filter(s => s.status === 'expired').length },
    { id: 'cancelled', label: 'Cancelled', count: subscriptions.filter(s => s.status === 'cancelled').length }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'expired': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'cancelled': return <AlertTriangle className="w-4 h-4 text-gray-500" />;
      default: return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Subscription Management</h2>
        <div className="flex items-center space-x-4 mt-4 lg:mt-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by driver or plan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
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
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setPagination({ ...pagination, page: 1 });
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === tab.id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
              }`}
          >
            <span>{tab.label}</span>
            <span className="text-xs bg-slate-200 px-2 py-1 rounded-full">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 overflow-hidden">
        {loading && (
          <div className="text-center py-10 text-slate-500">Loading subscriptions...</div>
        )}
        {!loading && filteredSubscriptions.length === 0 && (
          <div className="text-center py-10 text-slate-500">No subscriptions found</div>
        )}
        {!loading && filteredSubscriptions.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Driver</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Plan</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Expiry Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSubscriptions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium">
                          {(sub.userId?.fullName || sub.userId?.phoneNumber || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">
                            {sub.userId?.fullName || 'N/A'}
                          </div>
                          <div className="text-sm text-slate-500">
                            {sub.userId?.countryCode} {sub.userId?.phoneNumber}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium">{sub.planId?.name || 'N/A'}</div>
                      <div className="text-xs text-slate-500">{sub.planId?.days} days</div>
                    </td>
                    <td className="px-6 py-4 text-sm">₹{sub.amount}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(sub.status)}
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(sub.status)}`}>
                          {sub.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {sub.expiryDate ? new Date(sub.expiryDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedSubscription(sub)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {sub.status === 'active' && (
                          <button
                            onClick={() => {
                              setSelectedSubscription(sub);
                              setCancelModalOpen(true);
                            }}
                            className="text-red-600 hover:text-red-800 p-1 rounded"
                            title="Cancel Subscription"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredSubscriptions.length > 0 && (
        <div className="flex justify-between items-center">
          <button
            disabled={pagination.page <= 1}
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
            className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          >
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
            className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* View Details Modal */}
      {selectedSubscription && !cancelModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-slate-800">Subscription Details</h3>
                <button onClick={() => setSelectedSubscription(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-slate-800 mb-2">Driver Information</h4>
                    <p><strong>Name:</strong> {selectedSubscription.userId?.fullName || 'N/A'}</p>
                    <p><strong>Phone:</strong> {selectedSubscription.userId?.countryCode} {selectedSubscription.userId?.phoneNumber}</p>
                    <p><strong>Email:</strong> {selectedSubscription.userId?.email || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-slate-800 mb-2">Plan Details</h4>
                    <p><strong>Plan:</strong> {selectedSubscription.planId?.name}</p>
                    <p><strong>Duration:</strong> {selectedSubscription.planId?.days} days</p>
                    <p><strong>Price:</strong> ₹{selectedSubscription.amount}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-slate-800 mb-2">Subscription Timeline</h4>
                    <p><strong>Status:</strong> {selectedSubscription.status}</p>
                    <p><strong>Start Date:</strong> {new Date(selectedSubscription.startDate).toLocaleString()}</p>
                    <p><strong>Expiry Date:</strong> {new Date(selectedSubscription.expiryDate).toLocaleString()}</p>
                    <p><strong>Auto Renew:</strong> {selectedSubscription.autoRenew ? 'Yes' : 'No'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-slate-800 mb-2">Payment Info</h4>
                    <p><strong>Transaction ID:</strong> {selectedSubscription.cashfreePaymentId || 'N/A'}</p>
                    <p><strong>Order ID:</strong> {selectedSubscription.cashfreeOrderId}</p>
                    {selectedSubscription.paymentDetails?.cancelledAt && (
                      <p><strong>Cancelled At:</strong> {new Date(selectedSubscription.paymentDetails.cancelledAt).toLocaleString()}</p>
                    )}
                    {selectedSubscription.paymentDetails?.cancellationReason && (
                      <p><strong>Cancellation Reason:</strong> {selectedSubscription.paymentDetails.cancellationReason}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Subscription Modal */}
      {cancelModalOpen && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Cancel Subscription</h3>
              <button onClick={() => setCancelModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Are you sure you want to cancel the subscription for <strong>{selectedSubscription.userId?.fullName || 'driver'}</strong>?
            </p>
            <textarea
              placeholder="Reason for cancellation (required)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex space-x-3 mt-4">
              <button
                onClick={handleCancel}
                disabled={loading}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin mx-auto" /> : 'Confirm Cancel'}
              </button>
              <button
                onClick={() => setCancelModalOpen(false)}
                className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg hover:bg-slate-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;