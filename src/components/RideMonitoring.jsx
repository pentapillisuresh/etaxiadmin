import React, { useEffect, useState } from "react";
import {
  Phone,
  Download,
  FileDown,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  User,
  Clock,
} from "lucide-react";
import ApiService from "../hook/ApiService";

const RideMonitoring = () => {
  const [rides, setRides] = useState([]);
  const [filteredRides, setFilteredRides] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedRide, setSelectedRide] = useState(null);

  // Date filter
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Auto refresh
  const [autoRefresh, setAutoRefresh] = useState(true);

  const TOKEN = localStorage.getItem("adminToken");

  // Fetch rides from API
  const fetchRides = async () => {
    try {
      const res = await ApiService.get(
        `/v1/rides?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${TOKEN}` },
          'Content-Type': 'application/json',
        }
      );

      if (res.success) {
        setRides(res.rides);
        setFilteredRides(res.rides);
        setTotalPages(res.pages || 1);
      }
    } catch (err) {
      console.error("Error fetching rides:", err);
    }
  };

  useEffect(() => {
    fetchRides();
  }, [page]);

  // Auto-refresh every 20 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(fetchRides, 20000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  // Tab filter
  useEffect(() => {
    if (activeTab === "all") setFilteredRides(rides);
    else setFilteredRides(rides.filter((r) => r.status === activeTab));
  }, [activeTab, rides]);

  // Date range filter
  useEffect(() => {
    if (!fromDate && !toDate) {
      setFilteredRides(rides);
      return;
    }

    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    const result = rides.filter((r) => {
      const d = new Date(r.createdAt);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });

    setFilteredRides(result);
  }, [fromDate, toDate]);

  // Export CSV
  const exportCSV = () => {
    const headers = ["Ride ID", "Driver", "Driver Phone", "Rider", "Rider Phone", "Price", "Status"];
    const rows = filteredRides.map((r) => [
      r._id,
      r.driver?.name,
      r.driver?.phone,
      r.rider?.name,
      r.rider?.phone,
      r.price,
      r.status,
    ]);

    const csv = [headers, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rides-report.csv";
    a.click();
  };

  // Export PDF
  const exportPDF = () => {
    const text = filteredRides
      .map((r) => `${r._id} | ${r.driver.name} | ₹${r.price}`)
      .join("\n");

    const blob = new Blob([text], { type: "application/pdf" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "rides.pdf";
    a.click();
  };

  // Update status
  const updateStatus = async (id, newStatus) => {
    try {
      const res = await ApiService.patch(
        `/v1/users/updateStatus/${id}`,{ verifyStatus: newStatus },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      );

      if (res.success) {
        alert("Status updated!");
        fetchRides();
        setSelectedRide(null);
      }
    } catch (err) {
      console.log("Failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Ride Monitoring</h2>

        <div className="flex space-x-3">
          <button onClick={exportCSV} className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg">
            <Download size={18} /> CSV
          </button>

          <button onClick={exportPDF} className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-lg">
            <FileDown size={18} /> PDF
          </button>

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
              autoRefresh ? "bg-green-500 text-white" : "bg-gray-300"
            }`}
          >
            <RefreshCw size={18} /> Auto Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-3">
        {["all", "ongoing", "completed", "cancelled"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg ${
              activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Date range filter */}
      <div className="flex items-center space-x-4">
        <input type="date" className="p-2 border rounded" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
        <input type="date" className="p-2 border rounded" value={toDate} onChange={(e) => setToDate(e.target.value)} />
        <Filter />
      </div>

      {/* Ride list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRides.map((ride) => (
          <div key={ride._id} className="p-5 bg-white rounded-xl shadow">
            <div className="flex justify-between">
              <h3 className="font-bold">{ride._id}</h3>
              <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">{ride.status}</span>
            </div>

            <div className="mt-2 text-sm text-slate-600">
              <p>Price: ₹{ride.price}</p>
              <p className="flex items-center space-x-1">
                <User size={14} /> Driver: {ride.driver.name} ({ride.driver.phone})
              </p>
              <p className="flex items-center space-x-1">
                <User size={14} /> Rider: {ride.rider.name} ({ride.rider.phone})
              </p>
              <p className="flex items-center space-x-1">
                <Clock size={14} /> {new Date(ride.createdAt).toLocaleString()}
              </p>
            </div>

            <button className="mt-3 w-full bg-black text-white py-2 rounded-lg" onClick={() => setSelectedRide(ride)}>
              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center space-x-2">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-4 py-2 bg-gray-200 rounded">
          Prev
        </button>

        <span className="px-4 py-2">{page} / {totalPages}</span>

        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-4 py-2 bg-gray-200 rounded">
          Next
        </button>
      </div>

      {/* Modal */}
      {selectedRide && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-lg p-5 rounded-xl relative">
            <button className="absolute right-4 top-2 text-2xl" onClick={() => setSelectedRide(null)}>×</button>

            <h3 className="text-xl font-bold mb-4">Ride Details — {selectedRide._id}</h3>

            {/* Driver */}
            <div className="bg-gray-100 p-4 rounded-lg">
              <h4 className="font-semibold">Driver</h4>
              <p>Name: {selectedRide.driver.name}</p>
              <p>Phone: {selectedRide.driver.phone}</p>

              <a
                href={`tel:${selectedRide.driver.phone}`}
                className="mt-2 inline-block px-4 py-2 bg-green-500 text-white rounded-lg"
              >
                <Phone size={16} /> Call Driver
              </a>
            </div>

            {/* Rider */}
            <div className="bg-gray-100 p-4 rounded-lg mt-4">
              <h4 className="font-semibold">Rider</h4>
              <p>Name: {selectedRide.rider.name}</p>
              <p>Phone: {selectedRide.rider.phone}</p>

              <a
                href={`tel:${selectedRide.rider.phone}`}
                className="mt-2 inline-block px-4 py-2 bg-blue-500 text-white rounded-lg"
              >
                <Phone size={16} /> Call Rider
              </a>
            </div>

            {/* Status update */}
            <div className="flex space-x-3 mt-5">
              <button
                onClick={() => updateStatus(selectedRide._id, "approved")}
                className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center space-x-1"
              >
                <CheckCircle size={16} /> Approve
              </button>

              <button
                onClick={() => updateStatus(selectedRide._id, "rejected")}
                className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center space-x-1"
              >
                <XCircle size={16} /> Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RideMonitoring;
