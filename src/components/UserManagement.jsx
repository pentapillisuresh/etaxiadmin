import React, { useEffect, useState } from "react";
import { Search, Download, Eye, Edit, Trash2, X, Users, User, UserCheck } from "lucide-react";
import ApiService from "../hook/ApiService";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // "all", "customer", "driver"
  const [filters, setFilters] = useState({
    search: "",
    status: "", // "active", "inactive", or ""
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1,
  });

  // Fetch users based on activeTab and pagination
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
      });
      // Add role filter only if tab is not "all"
      if (activeTab !== "all") {
        params.append("role", activeTab);
      }

      const response = await ApiService.get(`/v1/users/all?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          "Content-Type": "application/json",
        },
      });

      if (response.success) {
        const { users: userList, total, page, limit, pages } = response.data;
        setUsers(userList || []);
        setPagination({
          page: page || pagination.page,
          limit: limit || pagination.limit,
          total: total || 0,
          pages: pages || 1,
        });
      } else {
        console.error("API error:", response.message);
        alert(response.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset to page 1 when tab changes
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [activeTab]);

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, activeTab]);

  // Local filtering (search + status) on fetched users
  const filteredUsers = users.filter((user) => {
    const searchMatch = filters.search
      ? user.phoneNumber?.includes(filters.search)
      : true;
    const statusMatch =
      filters.status === ""
        ? true
        : filters.status === "active"
        ? user.isActive
        : filters.status === "inactive"
        ? !user.isActive
        : false;
    return searchMatch && statusMatch;
  });

  const getStatusColor = (isActive) =>
    isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";

  const getVerifyColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Export filtered users to CSV
  const exportToCSV = () => {
    if (filteredUsers.length === 0) {
      alert("No users available to export.");
      return;
    }
    const headers = [
      "Phone Number",
      "Role",
      "Active Status",
      "Verify Status",
      "Created At",
    ];
    const rows = filteredUsers.map((u) => [
      `${u.countryCode || ""} ${u.phoneNumber || ""}`,
      u.role || "",
      u.isActive ? "Active" : "Inactive",
      u.verifyStatus || "",
      u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "",
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    const date = new Date().toISOString().split("T")[0];
    link.download = `users_export_${activeTab}_${date}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Tab configuration
  const tabs = [
    { id: "all", label: "All Users", icon: Users },
    { id: "customer", label: "Customers", icon: User },
    { id: "driver", label: "Drivers", icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">User Management</h2>

      {/* Tab Bar */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-4" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-all
                  ${
                    activeTab === tab.id
                      ? "border-b-2 border-blue-500 text-blue-600 bg-white"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-xl shadow border space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by phone number..."
              className="pl-10 pr-4 py-2 bg-slate-50 rounded-lg border w-full"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>

          {/* Status Filter */}
          <select
            className="p-2 bg-slate-50 border rounded-lg"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {/* Export Button */}
          <button
            onClick={exportToCSV}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl p-4 border shadow">
        {loading ? (
          <div className="text-center py-10 text-slate-600">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-10 text-slate-600">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs text-slate-500">User</th>
                  <th className="px-6 py-4 text-left text-xs text-slate-500">Role</th>
                  <th className="px-6 py-4 text-left text-xs text-slate-500">Status</th>
                  <th className="px-6 py-4 text-left text-xs text-slate-500">Verify</th>
                  <th className="px-6 py-4 text-left text-xs text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium">
                          {user.countryCode} {user.phoneNumber}
                        </div>
                        <div className="text-sm text-slate-500">ID: {user._id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize">{user.role}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          user.isActive
                        )}`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getVerifyColor(
                          user.verifyStatus
                        )}`}
                      >
                        {user.verifyStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="text-blue-600"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        {/* <button className="text-green-600" title="Edit">
                          <Edit className="w-5 h-5" />
                        </button> */}
                        <button className="text-red-600" title="Delete">
                          <Trash2 className="w-5 h-5" />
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

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <button
          disabled={pagination.page <= 1}
          className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
        >
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.pages}
        </span>
        <button
          disabled={pagination.page >= pagination.pages}
          className="px-4 py-2 bg-slate-200 rounded disabled:opacity-40"
          onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
        >
          Next
        </button>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={() => setSelectedUser(null)}
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold mb-4">
              {selectedUser.countryCode} {selectedUser.phoneNumber}
            </h3>
            <div className="space-y-2">
              <p><strong>User ID:</strong> {selectedUser._id}</p>
              <p><strong>Role:</strong> {selectedUser.role}</p>
              <p><strong>Status:</strong> {selectedUser.isActive ? "Active" : "Inactive"}</p>
              <p><strong>Verification:</strong> {selectedUser.verifyStatus}</p>
              <p><strong>Created At:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</p>
              {selectedUser.role === "driver" && (
                <>
                  <p><strong>Vehicle Number:</strong> {selectedUser.vehicleNumber || "Not provided"}</p>
                  <p><strong>Vehicle Model:</strong> {selectedUser.vehicleModel || "Not provided"}</p>
                  <p><strong>Available:</strong> {selectedUser.isAvailable ? "Yes" : "No"}</p>
                  {selectedUser.vehicleBrand && <p><strong>Brand:</strong> {selectedUser.vehicleBrand}</p>}
                  {selectedUser.vehicleColor && <p><strong>Color:</strong> {selectedUser.vehicleColor}</p>}
                  {selectedUser.vehicleFuelType && <p><strong>Fuel Type:</strong> {selectedUser.vehicleFuelType}</p>}
                  {selectedUser.vehicleSeatingCapacity && <p><strong>Seating Capacity:</strong> {selectedUser.vehicleSeatingCapacity}</p>}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;