"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function PrescriptionForm() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointmentId");
  const router = useRouter();

  const [medicines, setMedicines] = useState([{ name: "", dosage: "", duration: "" }]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }]);
  };

  const updateMedicine = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("token");

    const res = await fetch(`https://cmsback.sampaarsh.cloud/prescriptions/${appointmentId}`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ medicines, notes })
    });

    if (res.ok) {
      alert("Prescription added successfully!");
      router.push("/dashboard");
    } else {
      alert("Error adding prescription.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow text-black">
      <h1 className="text-xl font-bold mb-6">Add Prescription (Appt ID: {appointmentId})</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {medicines.map((m, index) => (
          <div key={index} className="flex gap-2 border-b pb-4">
            <input placeholder="Name" className="border p-2 w-full rounded" value={m.name} onChange={(e) => updateMedicine(index, "name", e.target.value)} required />
            <input placeholder="Dosage" className="border p-2 w-full rounded" value={m.dosage} onChange={(e) => updateMedicine(index, "dosage", e.target.value)} required />
            <input placeholder="Duration" className="border p-2 w-full rounded" value={m.duration} onChange={(e) => updateMedicine(index, "duration", e.target.value)} required />
          </div>
        ))}
        <button type="button" onClick={addMedicineRow} className="text-blue-600 font-bold">+ Add Another Medicine</button>
        <textarea placeholder="Notes" className="border w-full p-2 rounded h-24" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded font-bold">
          {loading ? "Saving..." : "Save Prescription"}
        </button>
      </form>
    </div>
  );
}

export default function Page() {
  return <Suspense><PrescriptionForm /></Suspense>;
}