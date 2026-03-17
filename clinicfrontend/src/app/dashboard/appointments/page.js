"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("https://cmsback.sampaarsh.cloud/appointments/my", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  if (loading) return <p className="text-center p-10">Loading your schedule...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-black">My Appointments</h1>
      <div className="bg-white shadow rounded-lg border overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date/Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Token</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-black">
            {appointments.map((app) => (
              <tr key={app.id}>
                <td className="px-6 py-4">
                  <p className="font-bold">{app.appointmentDate.split('T')[0]}</p>
                  <p className="text-sm text-gray-500">{app.timeSlot}</p>
                </td>
                <td className="px-6 py-4 font-mono font-bold text-blue-600">
                  #{app.queueEntry?.tokenNumber || "N/A"}
                </td>
                <td className="px-6 py-4 capitalize">
                   <span className={`px-2 py-1 rounded-full text-xs ${app.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                    {app.status}
                   </span>
                </td>
                <td className="px-6 py-4">
                  <Link 
                    href={`/dashboard/appointments/${app.id}`}
                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                  >
                    Prescription & Reports
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <p className="p-10 text-center text-gray-500">No appointments found.</p>}
      </div>
    </div>
  );
}