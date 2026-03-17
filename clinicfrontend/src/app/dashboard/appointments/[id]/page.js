"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function AppointmentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(`https://cmsback.sampaarsh.cloud/appointments/${id}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const result = await res.json();
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <p className="p-10 text-center">Loading details...</p>;
  if (!data) return <p className="p-10 text-center">Record not found.</p>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-end border-b pb-4">
        <h1 className="text-3xl font-bold text-black">Medical Record</h1>
        <p className="text-gray-500 italic">ID: {id}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Prescription Section */}
        <section className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            💊 Prescription
          </h2>
          {data.prescription ? (
            <div className="space-y-4">
              <table className="w-full text-sm text-black">
                <thead>
                  <tr className="border-b">
                    <th className="text-left pb-2">Medicine</th>
                    <th className="text-left pb-2">Dosage</th>
                    <th className="text-left pb-2">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {data.prescription.medicines?.map((m, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 font-medium">{m.name}</td>
                      <td className="py-2">{m.dosage}</td>
                      <td className="py-2">{m.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 bg-gray-50 p-3 rounded text-sm text-black">
                <strong>Notes:</strong> {data.prescription.notes || "No extra notes."}
              </div>
            </div>
          ) : (
            <p className="text-gray-400">Prescription not yet added by doctor.</p>
          )}
        </section>

        {/* Report Section */}
        <section className="bg-white p-6 rounded-lg shadow border-l-4 border-teal-500">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            📄 Medical Report
          </h2>
          {data.report ? (
            <div className="space-y-3 text-black">
              <p><strong>Diagnosis:</strong> {data.report.diagnosis}</p>
              <p><strong>Tests Recommended:</strong> {data.report.tests}</p>
              <div className="mt-4 bg-gray-50 p-3 rounded text-sm">
                <strong>Remarks:</strong> {data.report.remarks}
              </div>
            </div>
          ) : (
            <p className="text-gray-400">Report not yet generated.</p>
          )}
        </section>
      </div>
    </div>
  );
}