import React, { useEffect, useState } from "react";
import { User, Mail, MapPin, Home, Shield, Lock, Edit, Save, X } from "lucide-react";
import ApiService from "../hook/ApiService";

const AdminProfile = () => {
  const [admin, setAdmin] = useState(null); // null = loading, false = no data
  const [isEditing, setIsEditing] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const TOKEN = localStorage.getItem("adminToken");

  // Fetch admin profile
  const fetchProfile = async () => {
    try {
      const res = await ApiService.get("/v1/users/me", {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      });

      if (res.success && res.user) {
        setAdmin(res.user);
      } else {
        setAdmin(false); // No profile data
      }
    } catch (err) {
      console.error("PROFILE FETCH ERROR:", err);
      setAdmin(false); // API error
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Update admin profile
  const updateProfile = async () => {
    try {
      const res = await ApiService.patch(
        "/v1/users/profile",
        {
          fullName: admin.fullName,
          email: admin.email,
          area: admin.area,
          address: admin.address,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      );

      if (res.success) {
        alert("Profile updated successfully!");
        setIsEditing(false);
        fetchProfile();
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Change password
  const changePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }

    try {
      const res = await ApiService.patch(
        "/auth/admin/change-password",
        passwordData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      );

      if (res.success) {
        alert("Password updated successfully!");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Loading state
  if (admin === null)
    return (
      <div className="text-center py-20 text-white text-xl">Loading profile...</div>
    );

  // No data state
  if (admin === false)
    return (
      <div className="text-center py-20 text-white">
        <h2 className="text-3xl font-bold opacity-80 text-gray-700">No Profile Data Found</h2>
        <p className="opacity-60 mt-2 text-gray-500">
          Unable to load admin profile information.
        </p>
        <button
          onClick={fetchProfile}
          className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-blue-900 via-purple-900 to-teal-900">
      <div className="max-w-3xl mx-auto bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl text-white font-bold">Admin Profile</h1>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
            >
              <Edit className="w-5 h-5 mr-2" /> Edit
            </button>
          ) : (
            <div className="flex space-x-3">
              <button
                onClick={updateProfile}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700"
              >
                <Save className="w-5 h-5 mr-2" /> Save
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700"
              >
                <X className="w-5 h-5 mr-2" /> Cancel
              </button>
            </div>
          )}
        </div>

        {/* PROFILE DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div>
            <label className="text-blue-200 text-sm">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-blue-300" />
              <input
                type="text"
                disabled={!isEditing}
                value={admin.fullName || ""}
                onChange={(e) =>
                  setAdmin({ ...admin, fullName: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-blue-200 text-sm">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-blue-300" />
              <input
                type="email"
                disabled={!isEditing}
                value={admin.email || ""}
                onChange={(e) =>
                  setAdmin({ ...admin, email: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl"
              />
            </div>
          </div>

          {/* Area */}
          <div>
            <label className="text-blue-200 text-sm">Area</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-blue-300" />
              <input
                type="text"
                disabled={!isEditing}
                value={admin.area || ""}
                onChange={(e) => setAdmin({ ...admin, area: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="text-blue-200 text-sm">Address</label>
            <div className="relative">
              <Home className="absolute left-3 top-3 text-blue-300" />
              <input
                type="text"
                disabled={!isEditing}
                value={admin.address || ""}
                onChange={(e) => setAdmin({ ...admin, address: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <hr className="my-10 border-white/20" />

        {/* CHANGE PASSWORD */}
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
          <Shield className="w-6 h-6 mr-2 text-blue-300" /> Change Password
        </h2>

        <div className="space-y-6">
          {/* Current Password */}
          <div>
            <label className="text-blue-200 text-sm">Current Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-blue-300" />
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    currentPassword: e.target.value,
                  })
                }
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              />
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="text-blue-200 text-sm">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-blue-300" />
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, newPassword: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-blue-200 text-sm">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-blue-300" />
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value,
                  })
                }
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              />
            </div>
          </div>

          <button
            onClick={changePassword}
            className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700"
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
