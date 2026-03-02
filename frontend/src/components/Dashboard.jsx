import React, { useState, useEffect } from "react";
import { rpkiApi } from "../services/api";
import RegionCard from "./RegionCard";
import GlobalLoader from "./GlobalLoader";

function Dashboard() {
  const [state, setState] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [regionStats, setRegionStats] = useState(null);
  const [regionLoading, setRegionLoading] = useState(true);
const [regionError, setRegionError] = useState(false);
const [regionRetryCount, setRegionRetryCount] = useState(0);


  /* ---------- VRP REGION STATS ---------- */
const fetchVrpRegionStats = async () => {
  try {
    setRegionLoading(true);
    setRegionError(false);

    const res = await rpkiApi.getVRPs();
    const vrps = res.data.vrps || [];

    const counts = {
      apnic: 0,
      ripe: 0,
      arin: 0,
      afrinic: 0,
      lacnic: 0,
    };

    vrps.forEach((v) => {
      const ta = v.ta?.toLowerCase();
      if (counts[ta] !== undefined) {
        counts[ta]++;
      }
    });

    setRegionStats(counts);
  } catch (err) {
    if (regionRetryCount === 0) {
      setRegionRetryCount(1);
      fetchVrpRegionStats(); // 🔁 auto retry once
      return;
    }

    setRegionError(true);
  } finally {
    setRegionLoading(false);
  }
};

const retryRegionStats = () => {
  setRegionRetryCount(0);
  fetchVrpRegionStats();
};


  /* ---------- DASHBOARD DATA ---------- */
  const fetchDashboardData = async () => {
    try {
      if (!state) setLoading(true);

      const [stateResponse, metricsResponse] = await Promise.all([
        rpkiApi.getState(),
        rpkiApi.getMetrics(),
      ]);

      setState(stateResponse.data);

      const metricsText = metricsResponse.data;
      const metricsData = {};
      metricsText.split("\n").forEach((line) => {
        if (line && !line.startsWith("#")) {
          const [metric, value] = line.split(" ");
          if (metric && value) {
            metricsData[metric] = parseFloat(value);
          }
        }
      });

      setMetrics(metricsData);
      setError(null);
    } catch {
      setError("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchVrpRegionStats();

    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  /* ---------- LOADING ---------- */
  if (loading && !state) {
    return <GlobalLoader text="Loading dashboard…" />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 text-base rounded">
        {error}
      </div>
    );
  }

  /* ---------- UI ---------- */
  return (
    <div className="space-y-10">
      {/* TOP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card title="Current State">
          <Stat label="Serial" value={state?.serial || "N/A"} />
          <Stat label="VRP Count" value={state?.vrp_count || 0} />
          <Stat
            label="Last Update"
            value={
              state?.last_update
                ? new Date(state.last_update).toLocaleString()
                : "Never"
            }
          />
        </Card>

        <Card title="System Metrics">
          <Stat
            label="Fetch Failures"
            value={metrics?.rpki_fetch_failures_total || 0}
          />
          <Stat
            label="Snapshot Age"
            value={metrics?.rpki_snapshot_age_seconds || "N/A"}
          />
          <Stat
            label="Last Fetch"
            value={metrics?.rpki_last_successful_fetch_timestamp || "Never"}
          />
        </Card>

        <Card title="Quick Actions">
          <div className="space-y-3">
            <ActionButton onClick={fetchDashboardData}>
              Refresh Data
            </ActionButton>
            <ActionButton
              onClick={() => window.open("/api/v1/vrps", "_blank")}
            >
              View Raw VRPs
            </ActionButton>
            <ActionButton
              onClick={() => window.open("/metrics", "_blank")}
            >
              View Metrics
            </ActionButton>
          </div>
        </Card>
      </div>

    {/* REGION SECTION */}
<div className="space-y-4">
  {/* HEADER */}
  <div className="flex items-center justify-between">
    <h3 className="text-xl font-semibold text-slate-900">
      VRPs by Region
    </h3>

    {regionError && (
      <button
        onClick={retryRegionStats}
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Retry
      </button>
    )}
  </div>

  {/* CARDS */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
    <RegionCard
      title="APNIC"
      value={regionStats?.apnic}
      loading={regionLoading}
    />
    <RegionCard
      title="RIPE NCC"
      value={regionStats?.ripe}
      loading={regionLoading}
    />
    <RegionCard
      title="ARIN"
      value={regionStats?.arin}
      loading={regionLoading}
    />
    <RegionCard
      title="AFRINIC"
      value={regionStats?.afrinic}
      loading={regionLoading}
    />
    <RegionCard
      title="LACNIC"
      value={regionStats?.lacnic}
      loading={regionLoading}
    />
  </div>

  {regionError && (
    <div className="text-sm text-red-600">
      Failed to load VRP region data.
    </div>
  )}
</div>


      {/* HASH */}
      {state?.hash && (
        <div className="text-sm text-slate-500">
          Current Hash: {state.hash.substring(0, 16)}…
        </div>
      )}
    </div>
  );
}

/* ---------- SMALL COMPONENTS ---------- */

function Card({ title, children }) {
  return (
    <section className="bg-white border rounded-lg p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-4 border-b pb-2">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex justify-between text-base mb-3">
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold text-slate-900">
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>
    </div>
  );
}

function ActionButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left text-base px-4 py-2.5 rounded border
                 bg-slate-50 hover:bg-slate-100 font-medium transition"
    >
      {children}
    </button>
  );
}

export default Dashboard;
