"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BookAppointment() {
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Generate 15-minute intervals (e.g., 09:00-09:15)
  const generateSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      for (let min = 0; min < 60; min += 15) {
        const start = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        let endMin = min + 15;
        let endHour = hour;
        if (endMin === 60) {
          endMin = 0;
          endHour++;
        }
        const end = `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`;
        slots.push(`${start}-${end}`);
      }
    }
    return slots;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("https://cmsback.sampaarsh.cloud/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          appointmentDate: date,
          timeSlot: timeSlot,
        }),
      });

      if (response.ok) {
        alert("Appointment booked successfully!");
        router.push("/dashboard/appointments");
      } else {
        const errData = await response.json();
        setError(errData.message || "Failed to book. Slot might be taken or date is in the past.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-md border">
      <h2 className="text-2xl font-bold mb-6 text-black">Book Appointment</h2>
      <form onSubmit={handleBooking} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Date</label>
          <input
            type="date"
            required
            className="mt-1 block w-full border rounded-md p-2 text-black"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Time Slot</label>
          <select
            required
            className="mt-1 block w-full border rounded-md p-2 text-black"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
          >
            <option value="">-- Choose a slot --</option>
            {generateSlots().map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md font-bold disabled:bg-blue-300"
        >
          {loading ? "Processing..." : "Confirm Appointment"}
        </button>
      </form>
    </div>
  );
}