"use client";
import { useEffect, useState } from "react";

export default function PatientReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("https://cmsback.sampaarsh.cloud/reports/my", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setReports(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-10 text-center text-black">Loading Reports...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-black">Medical Reports</h1>
      <div className="grid gap-6">
        {reports.map((r) => (
          <div key={r.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between border-b pb-4 mb-4">
              <h2 className="text-lg font-bold text-blue-700">{r.diagnosis}</h2>
              <span className="text-sm text-gray-500">{r.appointment.appointmentDate.split("T")[0]}</span>
            </div>
            <div className="space-y-3 text-black">
              <p><strong>Tests Recommended:</strong> {r.testRecommended}</p>
              <p><strong>Remarks:</strong> {r.remarks}</p>
              <p className="text-sm text-gray-600 italic">By: Dr. {r.doctor.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}