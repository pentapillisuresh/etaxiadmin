import React, { useState, useEffect } from 'react';
import { Plus, Edit, Eye, X, Save, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import ApiService from '../hook/ApiService';

const SubscriptionPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [currentPlan, setCurrentPlan] = useState({
    _id: null,
    name: '',
    price: '',
    days: '',
    isActive: true
  });
  const [formErrors, setFormErrors] = useState({});

  // Fetch all plans
  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await ApiService.get('/plan', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`
        }
      });
      
      // ApiService interceptor returns { success, data, message }
      if (response.success) {
        setPlans(response.data || []);
      } else {
        alert(response.message || 'Failed to fetch plans');
      }
    } catch (error) {
      console.error('Fetch plans error:', error);
      alert('Unable to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // Reset form
  const resetForm = () => {
    setCurrentPlan({
      _id: null,
      name: '',
      price: '',
      days: '',
      isActive: true
    });
    setFormErrors({});
  };

  // Open modal for add
  const handleAddClick = () => {
    resetForm();
    setModalMode('add');
    setModalOpen(true);
  };

  // Open modal for view
  const handleViewClick = (plan) => {
    setCurrentPlan({ ...plan });
    setModalMode('view');
    setModalOpen(true);
  };

  // Open modal for edit
  const handleEditClick = (plan) => {
    setCurrentPlan({ ...plan });
    setModalMode('edit');
    setModalOpen(true);
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!currentPlan.name.trim()) errors.name = 'Plan name is required';
    if (!currentPlan.price || currentPlan.price <= 0) errors.price = 'Price must be greater than 0';
    if (!currentPlan.days || currentPlan.days <= 0) errors.days = 'Days must be at least 1';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit add/edit
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const payload = {
        name: currentPlan.name,
        price: Number(currentPlan.price),
        days: Number(currentPlan.days),
        isActive: currentPlan.isActive
      };

      let response;
      if (modalMode === 'add') {
        response = await ApiService.post('/plan', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        response = await ApiService.patch(`/plan/${currentPlan._id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      if (response.success) {
        alert(`Plan ${modalMode === 'add' ? 'created' : 'updated'} successfully`);
        setModalOpen(false);
        fetchPlans(); // refresh list
      } else {
        alert(response.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle active status inline (optional – but matches "update status")
  const toggleActiveStatus = async (plan) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      const payload = {
        name: plan.name,
        price: plan.price,
        days: plan.days,
        isActive: !plan.isActive
      };
      const response = await ApiService.patch(`/plan/${plan._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.success) {
        fetchPlans();
      } else {
        alert(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Status toggle error:', error);
      alert('Unable to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Subscription Plans</h2>
        <button
          onClick={handleAddClick}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Plan</span>
        </button>
      </div>

      {/* Plans Table */}
      <div className="bg-white rounded-2xl border shadow overflow-hidden">
        {loading && !modalOpen && (
          <div className="text-center py-10 text-slate-500">Loading plans...</div>
        )}
        {!loading && plans.length === 0 && (
          <div className="text-center py-10 text-slate-500">No subscription plans found. Click "Add Plan" to create one.</div>
        )}
        {!loading && plans.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Plan Name</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Price (₹)</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Duration (Days)</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {plans.map((plan) => (
                  <tr key={plan._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-medium text-slate-800">{plan.name}</td>
                    <td className="px-6 py-4">₹ {plan.price}</td>
                    <td className="px-6 py-4">{plan.days} days</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleActiveStatus(plan)}
                        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                          plan.isActive
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {plan.isActive ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{plan.isActive ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleViewClick(plan)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleEditClick(plan)}
                          className="text-green-600 hover:text-green-800"
                          title="Edit Plan"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal (Add / Edit / View) */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">
                {modalMode === 'add' && 'Add New Plan'}
                {modalMode === 'edit' && 'Edit Plan'}
                {modalMode === 'view' && 'Plan Details'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* View Mode */}
            {modalMode === 'view' && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-slate-600">Plan Name</label>
                  <p className="text-slate-800 bg-slate-50 p-2 rounded">{currentPlan.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Price (₹)</label>
                  <p className="text-slate-800 bg-slate-50 p-2 rounded">₹ {currentPlan.price}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Duration (Days)</label>
                  <p className="text-slate-800 bg-slate-50 p-2 rounded">{currentPlan.days} days</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600">Status</label>
                  <p className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-1 ${currentPlan.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {currentPlan.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="pt-4">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="w-full px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* Add / Edit Form */}
            {(modalMode === 'add' || modalMode === 'edit') && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    value={currentPlan.name}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, name: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${formErrors.name ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={currentPlan.price}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, price: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${formErrors.price ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {formErrors.price && <p className="text-xs text-red-500 mt-1">{formErrors.price}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Days) *</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={currentPlan.days}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, days: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${formErrors.days ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {formErrors.days && <p className="text-xs text-red-500 mt-1">{formErrors.days}</p>}
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={currentPlan.isActive}
                    onChange={(e) => setCurrentPlan({ ...currentPlan, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Active (visible to users)</label>
                </div>
                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{modalMode === 'add' ? 'Create Plan' : 'Update Plan'}</span>
                  </button>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPlans;