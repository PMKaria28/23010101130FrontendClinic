"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function ReportForm() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId");
  const router = useRouter();

  const [form, setForm] = useState({ diagnosis: "", testRecommended: "", remarks: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    const res = await fetch(`https://cmsback.sampaarsh.cloud/reports/${appointmentId}`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      alert("Report saved successfully!");
      router.push("/dashboard");
    } else {
      alert("Failed to save report.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded shadow text-black">
      <h1 className="text-xl font-bold mb-6">Medical Report (Appt ID: {appointmentId})</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold mb-1">Diagnosis</label>
          <input className="border w-full p-2 rounded" value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Tests Recommended</label>
          <input className="border w-full p-2 rounded" value={form.testRecommended} onChange={(e) => setForm({...form, testRecommended: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Remarks</label>
          <textarea className="border w-full p-2 rounded h-24" value={form.remarks} onChange={(e) => setForm({...form, remarks: e.target.value})} required />
        </div>
        <button disabled={loading} className="w-full bg-teal-600 text-white py-2 rounded font-bold">
          {loading ? "Processing..." : "Save Report"}
        </button>
      </form>
    </div>
  );
}

export default function Page() {
  return <Suspense><ReportForm /></Suspense>;
}

