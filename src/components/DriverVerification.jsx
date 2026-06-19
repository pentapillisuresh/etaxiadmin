import React, { useState, useEffect } from 'react';
import {
  FileText, CheckCircle, XCircle, Clock, Eye, Download, User,
  Car, CreditCard, Camera, Calendar, AlertTriangle, Mail, Phone, Edit
} from 'lucide-react';
import ApiService from '../hook/ApiService';

const DriverVerification = () => {
  const [drivers, setDrivers] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1
  });

  const token = localStorage.getItem("adminToken"); // Changed from "token" to "adminToken"

  // Fetch drivers (only role=driver)
  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const response = await ApiService.get(
        `/v1/users/all?page=${pagination.page}&limit=${pagination.limit}&role=driver`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.success) {
        const { users, total, page, limit, pages } = response.data;
        setDrivers(users || []);
        setPagination({
          page: page || pagination.page,
          limit: limit || pagination.limit,
          total: total || 0,
          pages: pages || 1
        });
      } else {
        console.error("API error:", response.message);
      }
    } catch (err) {
      console.error("Error fetching drivers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [pagination.page]); // Re-fetch when page changes

  // Status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "approved": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getDocIcon = (status) => {
    switch (status) {
      case "approved": return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "rejected": return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  // Filter based on active tab
  const filteredDrivers = drivers.filter((d) =>
    activeTab === "all" ? true : d.verifyStatus === activeTab
  );

  // Update driver verification status
  const updateStatus = async (id, newStatus) => {
    try {
      const response = await ApiService.patch(
        `/v1/users/updateStatus/${id}`,
        { verifyStatus: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.success) {
        await fetchDrivers(); // refresh list
        setSelectedDriver(null);
        alert(`Status updated to ${newStatus}`);
      } else {
        alert(response.message || "Failed to update status");
      }
    } catch (err) {
      console.error("Error updating status", err);
      alert("Failed to update status. Please try again.");
    }
  };

  // Export filtered drivers to CSV
  const exportCSV = () => {
    const dataToExport = filteredDrivers.length ? filteredDrivers : drivers;
    if (dataToExport.length === 0) {
      alert("No drivers to export");
      return;
    }

    const headers = ["Phone Number", "Full Name", "Email", "Status", "Vehicle Number", "Created At"];
    const rows = dataToExport.map((d) => [
      `${d.countryCode || ""} ${d.phoneNumber || ""}`.trim(),
      d.fullName || "N/A",
      d.email || "N/A",
      d.verifyStatus || "pending",
      d.vehicleNumber || "N/A",
      d.createdAt ? new Date(d.createdAt).toLocaleDateString() : "N/A"
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `drivers_report_${activeTab}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Tab counts (based on fetched drivers)
  const tabs = [
    { id: "all", label: "All", count: drivers.length },
    { id: "pending", label: "Pending", count: drivers.filter(d => d.verifyStatus === "pending").length },
    { id: "approved", label: "Approved", count: drivers.filter(d => d.verifyStatus === "approved").length },
    { id: "rejected", label: "Rejected", count: drivers.filter(d => d.verifyStatus === "rejected").length }
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Driver Verification</h2>
        <button
          onClick={exportCSV}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg"
        >
          <Download className="w-4 h-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === tab.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-600"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Loader */}
      {loading && <p className="text-center text-gray-500">Loading drivers...</p>}

      {/* Driver Cards */}
      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDrivers.map((d) => (
            <div key={d._id} className="bg-white/80 rounded-2xl p-6 shadow-lg border border-gray-100">

              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold">{d.fullName || d.phoneNumber || "Driver"}</h3>
                  <p className="text-xs text-slate-500">{d.email || `${d.countryCode || ""} ${d.phoneNumber || ""}`}</p>
                </div>
                <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(d.verifyStatus)}`}>
                  {d.verifyStatus}
                </span>
              </div>

              <p className="text-sm text-slate-600 mb-4">
                <Phone className="w-3 h-3 inline mr-1" />
                {d.countryCode} {d.phoneNumber}
              </p>

              {/* Vehicle info snippet if available */}
              {d.vehicleNumber && (
                <p className="text-xs text-slate-500 mb-3">
                  <Car className="w-3 h-3 inline mr-1" />
                  {d.vehicleNumber} {d.vehicleModel ? `(${d.vehicleModel})` : ""}
                </p>
              )}

              {/* Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedDriver(d)}
                  className="flex-1 px-3 py-2 bg-slate-100 text-sm rounded-lg hover:bg-slate-200 transition"
                >
                  <Eye className="w-4 h-4 inline mr-1" />
                  View
                </button>

                <button
                  onClick={() => updateStatus(d._id, "approved")}
                  className="flex-1 px-3 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition"
                >
                  Approve
                </button>

                <button
                  onClick={() => updateStatus(d._id, "rejected")}
                  className="flex-1 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {!loading && drivers.length > 0 && (
        <div className="flex justify-between items-center mt-4">
          <button
            disabled={pagination.page <= 1}
            onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
            className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          >
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.pages}</span>
          <button
            disabled={pagination.page >= pagination.pages}
            onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
            className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Driver Details Modal */}
      {selectedDriver && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">Driver Details</h3>
              <button onClick={() => setSelectedDriver(null)} className="text-2xl hover:text-gray-600">&times;</button>
            </div>

            <div className="space-y-3">
              <p><strong>Full Name:</strong> {selectedDriver.fullName || "N/A"}</p>
              <p><strong>Email:</strong> {selectedDriver.email || "N/A"}</p>
              <p><strong>Phone:</strong> {selectedDriver.countryCode} {selectedDriver.phoneNumber}</p>
              <p><strong>Status:</strong> 
                <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${getStatusColor(selectedDriver.verifyStatus)}`}>
                  {selectedDriver.verifyStatus}
                </span>
              </p>
              <p><strong>Active:</strong> {selectedDriver.isActive ? "Yes" : "No"}</p>
              <p><strong>Available:</strong> {selectedDriver.isAvailable ? "Yes" : "No"}</p>
              <p><strong>Created At:</strong> {new Date(selectedDriver.createdAt).toLocaleString()}</p>

              {/* Vehicle details (only if present) */}
              {selectedDriver.vehicleNumber && (
                <div className="border-t pt-3 mt-2">
                  <h4 className="font-semibold flex items-center gap-2"><Car className="w-4 h-4" /> Vehicle Information</h4>
                  <p><strong>Vehicle Number:</strong> {selectedDriver.vehicleNumber}</p>
                  <p><strong>Type:</strong> {selectedDriver.vehicleType || "N/A"}</p>
                  <p><strong>Brand:</strong> {selectedDriver.vehicleBrand || "N/A"}</p>
                  <p><strong>Model:</strong> {selectedDriver.vehicleModel || "N/A"}</p>
                  <p><strong>Color:</strong> {selectedDriver.vehicleColor || "N/A"}</p>
                  <p><strong>Fuel Type:</strong> {selectedDriver.vehicleFuelType || "N/A"}</p>
                  <p><strong>Seating Capacity:</strong> {selectedDriver.vehicleSeatingCapacity || "N/A"}</p>
                  <p><strong>Insurance Number:</strong> {selectedDriver.vehicleInsuranceNumber || "N/A"}</p>
                  <p><strong>RC Number:</strong> {selectedDriver.vehicleRCNumber || "N/A"}</p>
                  {selectedDriver.area && <p><strong>Area:</strong> {selectedDriver.area}</p>}
                  {selectedDriver.address && <p><strong>Address:</strong> {selectedDriver.address}</p>}
                </div>
              )}

              {/* Document IDs (if present) */}
              {(selectedDriver.profilePicture || selectedDriver.licenseFront || selectedDriver.rcFront) && (
                <div className="border-t pt-3 mt-2">
                  <h4 className="font-semibold flex items-center gap-2"><Camera className="w-4 h-4" /> Documents</h4>
                  {selectedDriver.profilePicture && <p><strong>Profile Picture ID:</strong> {selectedDriver.profilePicture}</p>}
                  {selectedDriver.licenseFront && <p><strong>License Front ID:</strong> {selectedDriver.licenseFront}</p>}
                  {selectedDriver.licenseBack && <p><strong>License Back ID:</strong> {selectedDriver.licenseBack}</p>}
                  {selectedDriver.rcFront && <p><strong>RC Front ID:</strong> {selectedDriver.rcFront}</p>}
                  {selectedDriver.rcBack && <p><strong>RC Back ID:</strong> {selectedDriver.rcBack}</p>}
                </div>
              )}
            </div>

            {/* Action buttons inside modal */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => updateStatus(selectedDriver._id, "approved")}
                className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
              >
                Approve
              </button>
              <button
                onClick={() => updateStatus(selectedDriver._id, "rejected")}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
              >
                Reject
              </button>
              <button
                onClick={() => updateStatus(selectedDriver._id, "pending")}
                className="flex-1 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600"
              >
                Set Pending
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverVerification;