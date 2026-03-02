import React, { useState } from "react";
import { rpkiApi } from "../services/api";

function RouteValidator() {
  const [formData, setFormData] = useState({ asn: "", prefix: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.asn || !formData.prefix) {
      setError("ASN and Prefix are required");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await rpkiApi.validateRoute(formData.asn, formData.prefix);
      setResult(res.data);
    } catch {
      setError("Validation failed");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

return (
  <div className="flex justify-center">
    <div className="space-y-8 w-full max-w-4xl">
      {/* HEADER */}
      <div className="text-center">
        <h2 className="text-xl font-semibold text-slate-900">
          BGP Route Validation
        </h2>
        <p className="text-sm text-slate-500">
          Validate BGP announcements against RPKI data
        </p>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-lg p-6 space-y-4 shadow-sm"
      >
        <Input
          label="AS Number"
          placeholder="AS15169 or 15169"
          value={formData.asn}
          onChange={(v) => setFormData({ ...formData, asn: v })}
        />

        <Input
          label="IP Prefix"
          placeholder="8.8.8.0/24"
          value={formData.prefix}
          onChange={(v) =>
            setFormData({ ...formData, prefix: v })
          }
        />

        <div className="flex justify-center">
          <button
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2.5 rounded text-base font-medium
                       hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Validating…" : "Validate Route"}
          </button>
        </div>
      </form>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 text-sm rounded text-center">
          {error}
        </div>
      )}

      {/* RESULT */}
      {result && (
        <div className="bg-white border rounded-lg p-6 space-y-4 shadow-sm text-center">
          <span
            className={`inline-flex px-4 py-1.5 text-sm font-semibold rounded-full ${
              result.valid
                ? "bg-emerald-600 text-white"
                : "bg-red-600 text-white"
            }`}
          >
            {result.valid ? "VALID ROUTE" : "INVALID ROUTE"}
          </span>

          <div className="text-sm text-slate-700 space-y-1">
            <p><span className="font-medium">ASN:</span> {result.asn}</p>
            <p><span className="font-medium">Prefix:</span> {result.prefix}</p>
            <p><span className="font-medium">Serial:</span> {result.serial}</p>
          </div>
        </div>
      )}

      {/* ABOUT */}
      <div className="bg-slate-50 border rounded-lg p-6 text-sm text-slate-600 space-y-3">
        <h3 className="font-semibold text-slate-800 text-center">
          About Route Validation
        </h3>

        <ul className="list-disc ml-6 space-y-1">
          <li>Validates BGP route announcements against RPKI data</li>
          <li>Returns <b>VALID</b> if a matching VRP exists</li>
          <li>Returns <b>INVALID</b> if no matching VRP is found</li>
          <li>Based on <b>RFC 6811</b> – BGP Prefix Origin Validation</li>
        </ul>
      </div>
    </div>
  </div>
);

}

function Input({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        className="w-full rounded border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default RouteValidator;
