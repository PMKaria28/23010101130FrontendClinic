"use client";
import { useEffect, useState } from "react";

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/prescriptions/my", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setPrescriptions(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading Prescriptions...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-black">My Prescriptions</h1>
      <div className="grid gap-4">
        {prescriptions.map((p) => (
          <div key={p.id} className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-600">
            <div className="flex justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500 font-bold uppercase">Doctor</p>
                <p className="text-black font-semibold">Dr. {p.doctor.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 font-bold uppercase">Date</p>
                <p className="text-black">{p.appointment.appointmentDate.split("T")[0]}</p>
              </div>
            </div>
            <table className="w-full text-left text-sm mb-4">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-2 py-2">Medicine</th>
                  <th className="px-2 py-2">Dosage</th>
                  <th className="px-2 py-2">Duration</th>
                </tr>
              </thead>
              <tbody className="text-black">
                {p.medicines.map((m, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="px-2 py-2">{m.name}</td>
                    <td className="px-2 py-2">{m.dosage}</td>
                    <td className="px-2 py-2">{m.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="bg-blue-50 p-3 rounded text-sm text-blue-900">
              <strong>Notes:</strong> {p.notes}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}