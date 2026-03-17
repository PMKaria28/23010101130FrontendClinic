"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

export default function DashboardLayout({ children }) {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.push("/login");
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  // Define navigation based on roles
  const navigation = {
    patient: [
      { name: "Dashboard", href: "/dashboard" },
      { name: "Book Appointment", href: "/dashboard/book-appointment" },
      { name: "My Appointments", href: "/dashboard/appointments" },
      { name: "My Prescriptions", href: "/dashboard/prescriptions" },
      { name: "My Reports", href: "/dashboard/reports" },
    ],
    receptionist: [
      { name: "Queue (Manage)", href: "/dashboard/manage-queue" },
      { name: "TV Display", href: "/dashboard/tv-display" },
    ],
    doctor: [
      { name: "Today's Queue", href: "/dashboard" },
      { name: "Add Prescription", href: "/dashboard/add-prescription" },
      { name: "Add Report", href: "/dashboard/add-report" },
    ],
    admin: [
      { name: "Admin Dashboard", href: "/dashboard" },
      { name: "Manage Users", href: "/dashboard/users" },
    ],
  };

  if (!user) return <div className="p-10 text-center">Loading...</div>;

  const links = navigation[user.role] || [];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar */}
      <nav className="bg-blue-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <span className="font-bold text-xl uppercase tracking-wider">
                {user.clinicName}
              </span>
              <div className="hidden md:flex space-x-4">
                {links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === link.href ? "bg-blue-800" : "hover:bg-blue-600"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs opacity-80">{user.role}</p>
                <p className="text-sm font-semibold">{user.name}</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md text-sm font-bold transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}