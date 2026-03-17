"use client";
import { useEffect, useState } from "react";

export default function ManageQueue() {
  const [queue, setQueue] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue?date=${date}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setQueue(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Queue fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [date]);

  const updateStatus = async (id, newStatus) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        // Refresh the list to show updated status
        fetchQueue();
      } else {
        const err = await res.json();
        alert(err.message || "Transition not allowed");
      }
    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div className="space-y-6 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Manage Daily Queue</h1>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Select Date:</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="border rounded p-2 text-sm"
          />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg border overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">Token</th>
              <th className="px-6 py-3 text-left">Patient Details</th>
              <th className="px-6 py-3 text-left">Slot</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="p-10 text-center">Loading queue...</td></tr>
            ) : queue.length > 0 ? (
              queue.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-lg text-blue-600">#{item.tokenNumber}</td>
                  <td className="px-6 py-4">
                    <p className="font-semibold">{item.appointment.patient.name}</p>
                    <p className="text-xs text-gray-500">{item.appointment.patient.phone}</p>
                  </td>
                  <td className="px-6 py-4 text-sm">{item.appointment.timeSlot}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                      item.status === 'waiting' ? 'bg-blue-100 text-blue-700' :
                      item.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      item.status === 'done' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      {/* Waiting -> In Progress */}
                      <button
                        onClick={() => updateStatus(item.id, "in-progress")}
                        disabled={item.status !== "waiting"}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Start
                      </button>

                      {/* In Progress -> Done */}
                      <button
                        onClick={() => updateStatus(item.id, "done")}
                        disabled={item.status !== "in_progress"}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Done
                      </button>

                      {/* Waiting -> Skipped */}
                      <button
                        onClick={() => updateStatus(item.id, "skipped")}
                        disabled={item.status !== "waiting"}
                        className="bg-red-500 text-white px-3 py-1 rounded text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        Skip
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="p-10 text-center text-gray-500">No appointments for this date.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}