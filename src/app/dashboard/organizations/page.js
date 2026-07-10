"use client";

import { useState, useRef, useEffect } from "react";
import { Mail, Building2, Calendar, Download, FileText, FileSpreadsheet } from "lucide-react";
import { usePlatformOrganizations } from "@/querys/usePlatformQuery";
import ProTable from "@/components/custom/common/table/ProTable";
import { exportToPDF, exportToExcel } from "@/utils/exportHelper";

export default function OrganizationsPage() {
  const { data: orgs, isLoading } = usePlatformOrganizations();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const columns = [
    {
      key: "name",
      header: "Organization",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
            {row.name?.charAt(0) || 'O'}
          </div>
          <div>
            <div className="font-semibold text-slate-800">{row.name}</div>
            <div className="text-xs text-slate-500">{row.orgId}</div>
          </div>
        </div>
      )
    },
    {
      key: "email",
      header: "Contact Email",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-600">
          <Mail className="h-3.5 w-3.5 text-slate-400" />
          {row.email || "N/A"}
        </div>
      )
    },
    {
      key: "type",
      header: "Type",
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-600">
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
          {row.type || "Clinic"}
        </div>
      )
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${row.status === 'active'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-700 border-red-200'
          }`}>
          {row.status || "Unknown"}
        </span>
      )
    },
    {
      key: "expiry",
      header: "Subscription Expiry",
      render: (row) => {
        const isExpired = row.status === "expired";
        const expiryDisplay = row.expiry ? new Date(row.expiry).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'N/A';
        return (
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className={`h-3.5 w-3.5 ${isExpired ? 'text-red-400' : 'text-slate-400'}`} />
            <span className={isExpired ? 'text-red-600 font-medium' : ''}>{expiryDisplay}</span>
          </div>
        );
      }
    },
    {
      key: "actions",
      header: "Action",
      actions: true,
    }
  ];

  const handleExportPDF = () => {
    setShowExportMenu(false);
    exportToPDF(orgs || [], columns, "Organizations");
  };

  const handleExportExcel = () => {
    setShowExportMenu(false);
    exportToExcel(orgs || [], columns, "Organizations");
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 font-[family-name:var(--font-roboto)]">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">Organizations</h2>

        {/* Download Dropdown */}
        <div className="relative" ref={exportRef}>
          <button
            onClick={() => setShowExportMenu((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold
              bg-gradient-to-r from-emerald-600 to-teal-600 text-white
              shadow-md hover:shadow-lg hover:from-emerald-700 hover:to-teal-700
              transition-all duration-200 active:scale-95"
          >
            <Download className="h-4 w-4" />
            Download
          </button>

          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-emerald-100 shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/80">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Export As</p>
              </div>
              <button
                onClick={handleExportPDF}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors group"
              >
                <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors">
                  <FileText className="h-4 w-4 text-red-600" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">PDF Document</div>
                  <div className="text-[10px] text-slate-400">Download as .pdf</div>
                </div>
              </button>
              <button
                onClick={handleExportExcel}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors group border-t border-slate-100"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">Excel Spreadsheet</div>
                  <div className="text-[10px] text-slate-400">Download as .xlsx</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      <ProTable
        columns={columns}
        data={orgs || []}
        loading={isLoading}
        enableSearch={true}
        enablePagination={true}
        searchPlaceholders="Search organizations..."
      />
    </div>
  );
}
