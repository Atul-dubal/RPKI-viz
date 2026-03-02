import React, { useState, useEffect } from "react";
import { rpkiApi } from "../services/api";
import GlobalLoader from "./GlobalLoader";

function VRPList() {
  const [vrps, setVrps] = useState([]);
  const [filteredVrps, setFilteredVrps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ asn: "", prefix: "" });
  const [page, setPage] = useState(1);

  const itemsPerPage = 50;

  useEffect(() => {
    fetchVRPs();
  }, []);

  useEffect(() => {
    filterVRPs();
  }, [vrps, filters]);

  const fetchVRPs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await rpkiApi.getVRPs(filters);
      console.log(response);
      setVrps(response.data.vrps || []);
    } catch {
      setError("Failed to fetch VRPs");
      setVrps([]);
    } finally {
      setLoading(false);
    }
  };

  const filterVRPs = () => {
    let filtered = vrps;

    if (filters.asn) {
      filtered = filtered.filter((v) =>
        v.asn.toLowerCase().includes(filters.asn.toLowerCase())
      );
    }

    if (filters.prefix) {
      filtered = filtered.filter((v) =>
        v.prefix.includes(filters.prefix)
      );
    }

    setFilteredVrps(filtered);
    setPage(1);
  };

  const totalPages = Math.ceil(filteredVrps.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedVrps = filteredVrps.slice(
    startIndex,
    startIndex + itemsPerPage
  );


if (loading) {
  return <GlobalLoader text="Loading VRPs…" />;
}

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          Validated ROA Payloads (VRPs)
        </h2>

        {vrps.length > 0 && (
          <span className="text-sm text-gray-600">
            Showing {paginatedVrps.length} of {filteredVrps.length} (from{" "}
            {vrps.length})
          </span>
        )}
      </div>

      {/* FILTERS */}
      <div className="bg-white border border-gray-300 p-4 flex gap-3 flex-wrap">
        <input
          className="border px-3 py-2 text-sm w-64"
          placeholder="Filter by ASN (AS15169)"
          value={filters.asn}
          onChange={(e) =>
            setFilters((p) => ({ ...p, asn: e.target.value }))
          }
        />

        <input
          className="border px-3 py-2 text-sm w-64"
          placeholder="Filter by prefix (8.8.8.0/24)"
          value={filters.prefix}
          onChange={(e) =>
            setFilters((p) => ({ ...p, prefix: e.target.value }))
          }
        />

        <button
          onClick={fetchVRPs}
          className="border bg-gray-100 px-4 text-sm hover:bg-gray-200"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-300 text-red-700 p-2 text-sm">
          {error}
        </div>
      )}

      {/* TABLE */}
      {paginatedVrps.length > 0 ? (
        <>
          <div className="overflow-x-auto bg-white border border-gray-300">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2 text-left">ASN</th>
                  <th className="border px-3 py-2 text-left">Prefix</th>
                  <th className="border px-3 py-2 text-left">Max Length</th>
                  <th className="border px-3 py-2 text-left">Trust Anchor</th>
                </tr>
              </thead>
              <tbody>
                {paginatedVrps.map((vrp, i) => (
                  <tr key={i}>
                    <td className="border px-3 py-1">{vrp.asn}</td>
                    <td className="border px-3 py-1">{vrp.prefix}</td>
                    <td className="border px-3 py-1">{vrp.maxLength}</td>
                    <td className="border px-3 py-1">{vrp.ta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center text-sm">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border px-3 py-1 bg-gray-100 disabled:opacity-50"
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="border px-3 py-1 bg-gray-100 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-sm text-gray-600">
          No VRPs available
        </div>
      )}
    </div>
  );
}

export default VRPList;
