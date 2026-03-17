"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardPage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  if (!user) return null;

  // Render Logic based on Role
  switch (user.role) {
    case "patient":
      return <PatientHome />;
    case "receptionist":
      return <ReceptionistHome />;
    case "doctor":
      return <DoctorHome />;
    case "admin": // Explicitly handle the admin role
      return <AdminHome />;
    default:
      return (
        <div className="text-center p-10">
          <h1 className="text-2xl font-bold italic">Welcome, Admin</h1>
          <p className="text-gray-600">Please use the menu to manage your clinic.</p>
        </div>
      );
  }
}
function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("https://cmsback.sampaarsh.cloud/admin/clinic", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch clinic stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-10 text-center text-black">Loading Clinic Stats...</div>;

  const cards = [
    { label: "Total Users", count: stats?.userCount, color: "bg-blue-500" },
    { label: "Total Appointments", count: stats?.appointmentCount, color: "bg-green-500" },
    { label: "Current Queue", count: stats?.queueCount, color: "bg-orange-500" },
  ];

  return (
    <div className="space-y-8 text-black">
      <div>
        <h1 className="text-3xl font-bold">{stats?.name}</h1>
        <p className="text-gray-500 font-mono">Clinic Code: {stats?.code}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.label} className={`${card.color} p-6 rounded-xl shadow-lg text-white`}>
            <p className="text-sm font-medium opacity-80">{card.label}</p>
            <p className="text-4xl font-bold mt-2">{card.count}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-4">
        <Link href="/dashboard/users" className="bg-black text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800">
          Manage Users
        </Link>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS FOR EACH ROLE ---

// function PatientHome() {
//   const actions = [
//     { name: "Book Appointment", href: "/dashboard/book-appointment", color: "bg-blue-500" },
//     { name: "My Appointments", href: "/dashboard/appointments", color: "bg-green-500" },
//     { name: "My Prescriptions", href: "/dashboard/prescriptions", color: "bg-purple-500" },
//     { name: "My Reports", href: "/dashboard/reports", color: "bg-orange-500" },
//   ];

//   return (
//     <div className="space-y-6">
//       <h1 className="text-3xl font-extrabold text-gray-800">Patient Dashboard</h1>
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {actions.map((item) => (
//           <Link
//             key={item.name}
//             href={item.href}
//             className={`${item.color} h-32 flex items-center justify-center text-white text-xl font-bold rounded-xl shadow-md hover:scale-105 transition-transform text-center p-4`}
//           >
//             {item.name}
//           </Link>
//         ))}
//       </div>
//     </div>
//   );
// }
function PatientHome() {
  const [latestApp, setLatestApp] = useState(null);

  // Fetch the latest appointment to show on the dashboard
  useEffect(() => {
    const fetchLatest = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("https://cmsback.sampaarsh.cloud/appointments/my", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (data && data.length > 0) {
          // Get the most recent one (assuming the API returns sorted or you sort it)
          setLatestApp(data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      }
    };
    fetchLatest();
  }, []);

  const actions = [
    { name: "Book Appointment", href: "/dashboard/book-appointment", color: "bg-blue-600" },
    { name: "My Appointments", href: "/dashboard/appointments", color: "bg-green-600" },
    { name: "My Prescriptions", href: "/dashboard/prescriptions", color: "bg-purple-600" },
    { name: "My Reports", href: "/dashboard/reports", color: "bg-orange-600" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-black">Patient Dashboard</h1>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {actions.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`${item.color} h-28 flex items-center justify-center text-white text-lg font-bold rounded-xl shadow-lg hover:brightness-110 transition-all text-center p-4`}
          >
            {item.name}
          </Link>
        ))}
      </div>

      {/* Latest Appointment Card - The Link to [id]/page.js */}
      {latestApp && (
        <div className="bg-white border rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-black">Your Next Appointment</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
              {latestApp.status}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-black">
              <p className="text-sm text-gray-500 uppercase font-semibold">Date & Time</p>
              <p className="text-lg">{latestApp.appointmentDate.split('T')[0]} | {latestApp.timeSlot}</p>
              <p className="mt-2 text-sm">
                Token: <span className="font-bold text-blue-600">#{latestApp.queueEntry?.tokenNumber || "N/A"}</span>
              </p>
            </div>

            {/* THIS IS THE CALL TO [id]/page.js */}
            <Link 
              href={`/dashboard/appointments/${latestApp.id}`}
              className="bg-gray-100 hover:bg-gray-200 text-black px-6 py-2 rounded-lg font-semibold transition-colors border"
            >
              View Prescription & Reports
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// function ReceptionistHome() {
//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <h1 className="text-2xl font-bold">Queue Management</h1>
//         <Link href="/dashboard/tv-display" className="text-blue-600 underline">Open TV Display</Link>
//       </div>
//       <div className="bg-white shadow overflow-hidden rounded-lg border">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               {["Token", "Patient", "Phone", "Time Slot", "Status", "Actions"].map((h) => (
//                 <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
//               ))}
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//              {/* Dynamic data would map here */}
//              <tr>
//                <td className="px-6 py-4">#101</td>
//                <td className="px-6 py-4 font-medium text-black">John Doe</td>
//                <td className="px-6 py-4">9876543210</td>
//                <td className="px-6 py-4">10:15 AM</td>
//                <td className="px-6 py-4">
//                  <span className="px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-800">Waiting</span>
//                </td>
//                <td className="px-6 py-4 space-x-2">
//                  <button className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700">InProgress</button>
//                  <button className="bg-gray-400 text-white px-3 py-1 rounded text-xs hover:bg-gray-500">Skip</button>
//                </td>
//              </tr>
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }
function ReceptionistHome() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split("T")[0];

  const fetchQueue = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue?date=${today}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setQueue(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch queue", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const updateStatus = async (id, newStatus) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`https://cmsback.sampaarsh.cloud/queue/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchQueue(); // Refresh list after update
    } catch (err) {
      alert("Error updating status");
    }
  };

  return (
    <div className="space-y-6 text-black">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Queue Management ({today})</h1>
        <Link href="/dashboard/tv-display" className="text-blue-600 font-bold hover:underline">
          Open TV Display
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden rounded-lg border">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {["Token", "Patient", "Phone", "Time Slot", "Status", "Actions"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="6" className="p-10 text-center">Loading...</td></tr>
            ) : queue.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 font-bold text-blue-600">#{item.tokenNumber}</td>
                <td className="px-6 py-4 font-medium">{item.appointment.patient.name}</td>
                <td className="px-6 py-4">{item.appointment.patient.phone}</td>
                <td className="px-6 py-4">{item.appointment.timeSlot}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
                    item.status === "waiting" ? "bg-yellow-100 text-yellow-800" :
                    item.status === "in_progress" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                  }`}>
                    {item.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-6 py-4 space-x-2">
                  {item.status === "waiting" && (
                    <>
                      <button 
                        onClick={() => updateStatus(item.id, "in-progress")}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                      >
                        InProgress
                      </button>
                      <button 
                        onClick={() => updateStatus(item.id, "skipped")}
                        className="bg-gray-400 text-white px-3 py-1 rounded text-xs hover:bg-gray-500"
                      >
                        Skip
                      </button>
                    </>
                  )}
                  {item.status === "in_progress" && (
                    <button 
                      onClick={() => updateStatus(item.id, "done")}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700"
                    >
                      Mark Done
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DoctorHome() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQueue = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await fetch("https://cmsback.sampaarsh.cloud/doctor/queue", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setQueue(data);
        } else {
          setError("Failed to fetch today's queue.");
        }
      } catch (err) {
        setError("Network error. Could not load queue.");
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
  }, []);

  if (loading) return <div className="p-6 text-black">Loading today's queue...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="space-y-6 text-black">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Today's Queue</h1>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
          {queue.length} Patients Total
        </span>
      </div>

      <div className="bg-white shadow rounded-lg border overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-3 text-left">Token</th>
              <th className="px-6 py-3 text-left">Patient Name</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {queue.length > 0 ? (
              queue.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-blue-600">
                    #{item.tokenNumber}
                  </td>
                  <td className="px-6 py-4 font-medium">
                    {item.patientName}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                      item.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' : 
                      item.status === 'waiting' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-x-3 text-center">
                    {/* Link to Add Prescription using the correct appointmentId */}
                    <Link
                      href={`/dashboard/add-prescription?appointmentId=${item.appointmentId}`}
                      className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-semibold transition-colors"
                    >
                      Add Medicine
                    </Link>
                    {/* Link to Add Report using the correct appointmentId */}
                    <Link
                      href={`/dashboard/add-report?appointmentId=${item.appointmentId}`}
                      className="inline-block bg-teal-600 hover:bg-teal-700 text-white px-4 py-1.5 rounded-md text-sm font-semibold transition-colors"
                    >
                      Add Report
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-gray-500">
                  No patients in the queue for today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
