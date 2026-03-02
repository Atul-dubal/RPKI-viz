import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import VRPList from "./components/VRPList";
import RouteValidator from "./components/RouteValidator";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [healthStatus, setHealthStatus] = useState(null);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch("http://localhost:8080/health");
      const data = await response.json();
      setHealthStatus(data.status === "healthy");
    } catch {
      setHealthStatus(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "vrps":
        return <VRPList />;
      case "validator":
        return <RouteValidator />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 text-white px-8 py-5 flex justify-between items-center shadow">
        <h1 className="text-lg font-semibold tracking-wide">
          RPKI Visualization Dashboard
        </h1>

        <span
          className={`text-sm px-4 py-1.5 rounded-full font-medium ${
            healthStatus === null
              ? "bg-slate-500"
              : healthStatus
              ? "bg-emerald-600"
              : "bg-red-600"
          }`}
        >
          {healthStatus === null
            ? "Checking"
            : healthStatus
            ? "Online"
            : "Offline"}
        </span>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="flex">
          {[
            { id: "dashboard", label: "Dashboard" },
            { id: "vrps", label: "VRP List" },
            { id: "validator", label: "Route Validator" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 md:px-8 py-4 text-base font-medium transition border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600 bg-slate-50"
                  : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main */}
      <main className="flex-1 p-8">{renderContent()}</main>

      {/* Footer */}
      <footer className="bg-white border-t text-center text-sm text-slate-500 py-3">
        © {new Date().getFullYear()} RPKI Monitoring System — IIFON
      </footer>
    </div>
  );
}

export default App;
