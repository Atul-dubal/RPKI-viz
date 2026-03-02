import React from "react";

function RegionCard({ title, value, loading }) {
    return (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
            <div className="text-sm font-medium text-slate-500">
                {title}
            </div>

            <div className="mt-4">
                {loading ? (
                    <div className="h-9 w-24 bg-slate-200 rounded animate-pulse" />
                ) : (
                    <div className="text-4xl font-semibold text-slate-900">
                        {value?.toLocaleString() ?? "—"}
                    </div>
                )}
            </div>


            <div className="text-sm text-slate-400 mt-2">
                Total VRPs
            </div>
        </div>
    );
}

export default RegionCard;
