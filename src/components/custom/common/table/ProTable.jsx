// components/custom/common/table/ProTable.jsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Edit,
  Trash2,
  Eye,
  Download,
  Search,
  MoreVertical,
  Plus,
  CheckCircle,
  XCircle,
  Layers,
  X,
  Filter,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ProTable({
  columns = [],
  data = [],
  buttonFilters = [],
  headerActions = null,
  defaultPageSize = 10,
  enableSearch = false,
  enableFilters = false,
  enablePagination = true,
  enableSelection = false,
  enableExport = false,
  loading = false,
  className = "",
  bulkActions = [],
  onRowClick = null,
  onExport = null,
  onFilterChange = null,
  onSearchChange = null,
  onPageChange = null,
  totalItems = null,
  currentRemotePage = null,
  dropdownFilters = [],
  searchPlaceholders = {},
  defaultFilters = {},
  filterVariant = "buttons", // "buttons" or "dropdown"
  onSort = null,
  onPageSizeChange = null,
}) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(defaultFilters);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [selectedRows, setSelectedRows] = useState([]);

  // Fixed page-size options. (The old project varied this by hospital settings +
  // showed an export-confirmation for very large sizes — that lives with the
  // Settings/Confirmation features and can be added back later.)
  const pageSizeOptions = [10, 25, 50, 100, 200, 500];

  // Sync internal filters state when defaultFilters prop changes
  useEffect(() => {
    if (defaultFilters && Object.keys(defaultFilters).length > 0) {
      setFilters((prev) => ({ ...prev, ...defaultFilters }));
    }
  }, [JSON.stringify(defaultFilters)]);

  const hints = useMemo(() => {
    if (typeof searchPlaceholders === "object" && searchPlaceholders !== null) {
      return Object.values(searchPlaceholders);
    }
    return [searchPlaceholders || "Search..."];
  }, [searchPlaceholders]);

  const [hintIndex, setHintIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Animated typing placeholder
  useEffect(() => {
    if (!enableSearch || hints.length === 0) return;

    const currentHint = String(hints[hintIndex] || "");
    const typeSpeed = isDeleting ? 40 : 80;

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentHint.length) {
          setTyped(currentHint.substring(0, charIndex + 1));
          setCharIndex((prev) => prev + 1);
        } else {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        if (charIndex > 0) {
          setTyped(currentHint.substring(0, charIndex - 1));
          setCharIndex((prev) => prev - 1);
        } else {
          setIsDeleting(false);
          setHintIndex((prev) => (prev + 1) % hints.length);
        }
      }
    }, typeSpeed);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, hintIndex, hints, enableSearch]);

  // Normalize comparison helper
  const equalsFilter = (rowValue, filterValue) => {
    if (
      filterValue === "" ||
      filterValue === null ||
      filterValue === undefined ||
      filterValue === "all"
    )
      return true;

    const a = String(rowValue ?? "").trim().toLowerCase();
    const b = String(filterValue ?? "").trim().toLowerCase();
    return a === b;
  };

  // Handle search + filter + sort
  const processedData = useMemo(() => {
    let tempData = Array.isArray(data) ? [...data] : [];

    // Search
    if (enableSearch && search) {
      const q = search.toString().trim().toLowerCase();
      if (q.length > 0) {
        tempData = tempData.filter((row) => {
          for (const col of columns) {
            const val = col.searchAccessor
              ? col.searchAccessor(row)
              : row[col.key];

            if (String(val ?? "").toLowerCase().includes(q)) {
              return true;
            }
          }

          const searchableFields = [
            "fullname",
            "name",
            "firstName",
            "firstname",
            "lastName",
            "email",
            "phone",
            "mobile",
            "telephone",
            "designation",
            "title",
            "position",
            "department",
            "dept",
            "company",
            "address",
            "city",
            "state",
            "country",
            "code",
          ];

          for (const field of searchableFields) {
            if (row[field] && String(row[field]).toLowerCase().includes(q)) {
              return true;
            }
          }

          return false;
        });
      }
    }

    // Filters
    if (enableFilters || (buttonFilters && buttonFilters.length > 0)) {
      Object.keys(filters).forEach((key) => {
        const fv = filters[key];
        if (fv === "" || fv === null || fv === undefined) return;
        tempData = tempData.filter((row) => equalsFilter(row[key], fv));
      });
    }

    // Sorting
    if (sortConfig.key) {
      tempData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;

        const aNum = parseFloat(aValue);
        const bNum = parseFloat(bValue);
        const bothNumbers = !Number.isNaN(aNum) && !Number.isNaN(bNum);

        if (bothNumbers) {
          return sortConfig.direction === "asc" ? aNum - bNum : bNum - aNum;
        }

        const aStr = String(aValue).toLowerCase();
        const bStr = String(bValue).toLowerCase();
        if (aStr === bStr) return 0;
        return sortConfig.direction === "asc"
          ? aStr > bStr
            ? 1
            : -1
          : aStr < bStr
            ? 1
            : -1;
      });
    }

    return tempData;
  }, [
    data,
    search,
    filters,
    sortConfig,
    columns,
    enableSearch,
    enableFilters,
    buttonFilters,
  ]);

  // Pagination
  const isRemotePagination = totalItems !== null;
  const effectiveTotalItems = isRemotePagination
    ? totalItems
    : processedData.length;
  const effectivePage = currentRemotePage !== null ? currentRemotePage : page;

  const totalPages = Math.max(1, Math.ceil(effectiveTotalItems / pageSize));
  const paginatedData = useMemo(() => {
    if (isRemotePagination) return processedData; // Remote data already paginated
    const start = effectivePage * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, effectivePage, pageSize, isRemotePagination]);

  // Row selection
  const toggleRowSelection = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };
  const toggleAllRows = () => {
    if (selectedRows.length === paginatedData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedData.map((r) => r.id));
    }
  };

  // Sorting
  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });
    if (onSort) onSort(key, direction);
  };

  // Handle row click
  const handleRowClick = (row, event) => {
    if (
      event?.target?.type === "checkbox" ||
      event.target.closest("button") ||
      event.target.closest("a")
    ) {
      return;
    }
    if (onRowClick) onRowClick(row);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(0);
    if (onSearchChange) onSearchChange(value);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    if (onPageChange) onPageChange(newPage);
  };

  const handlePageSizeChange = (val) => {
    const size = parseInt(val);
    setPageSize(size);
    setPage(0);
    if (onPageChange) onPageChange(0);
    if (onPageSizeChange) onPageSizeChange(size);
  };

  // Handle dropdown selection (top generic filters)
  const handleDropdownChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value === "all" ? "" : value }));
    if (onFilterChange) onFilterChange(key, value);
  };

  // Toggle button/dropdown special filter
  const toggleButtonFilter = (bf) => {
    const key = bf.key;
    const value = bf.value ?? "";
    const newFilters = { ...filters };
    const prevValue = newFilters[key] ?? "";

    if (prevValue === value) {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }

    setFilters(newFilters);
    setPage(0);
    if (onFilterChange) {
      onFilterChange(key, newFilters[key] || "all", newFilters);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setFilters({});
    setPage(0);
  };

  // Action helpers
  const getRowActions = (row) => {
    const actionKeys = [
      "onApprove",
      "onReject",
      "onCreate",
      "onView",
      "onModule",
      "onEdit",
      "onDelete",
      "onMarkInactive",
      "onMarkActive",
      "onMarkBlacklist",
      "onCancel",
    ];
    const actions = {};
    actionKeys.forEach((key) => {
      if (row[key]) actions[key] = row[key];
    });
    return actions;
  };

  const getActionIcon = (actionKey) => {
    switch (actionKey) {
      case "onApprove":
        return <CheckCircle className="h-4 w-4 mr-2 text-green-600" />;
      case "onReject":
        return <XCircle className="h-4 w-4 mr-2 text-red-600" />;
      case "onCreate":
        return <Plus className="h-4 w-4 mr-2 text-gray-600" />;
      case "onView":
        return <Eye className="h-4 w-4 mr-2 text-gray-600" />;
      case "onModule":
        return <Layers className="h-4 w-4 mr-2 text-purple-600" />;
      case "onEdit":
        return <Edit className="h-4 w-4 mr-2 text-blue-600" />;
      case "onDelete":
        return <Trash2 className="h-4 w-4 mr-2 text-red-600" />;
      case "onMarkInactive":
        return <XCircle className="h-4 w-4 mr-2 text-red-600" />;
      case "onMarkActive":
        return <CheckCircle className="h-4 w-4 mr-2 text-emerald-600" />;
      case "onMarkBlacklist":
        return <AlertCircle className="h-4 w-4 mr-2 text-rose-600" />;
      case "onCancel":
        return <XCircle className="h-4 w-4 mr-2 text-orange-600" />;
      default:
        return <MoreVertical className="h-4 w-4 mr-2 text-gray-600" />;
    }
  };

  const getActionLabel = (actionKey) => {
    switch (actionKey) {
      case "onApprove":
        return "Mark Approve";
      case "onReject":
        return "Reject";
      case "onCreate":
        return "Add";
      case "onView":
        return "View";
      case "onModule":
        return "Modules";
      case "onEdit":
        return "Edit";
      case "onDelete":
        return "Delete";
      case "onMarkInactive":
        return "Mark Inactive";
      case "onMarkActive":
        return "Mark Active";
      case "onMarkBlacklist":
        return "Mark Blacklisted";
      case "onCancel":
        return "Cancel";
      default:
        return actionKey.replace("on", "");
    }
  };

  const getActionColorClass = (actionKey) => {
    switch (actionKey) {
      case "onApprove":
        return "text-green-700 hover:bg-green-50";
      case "onReject":
        return "text-red-700 hover:bg-red-50";
      case "onDelete":
        return "text-red-700 hover:bg-red-50";
      case "onMarkInactive":
        return "text-red-700 hover:bg-red-50";
      case "onMarkBlacklist":
        return "text-rose-700 hover:bg-rose-50";
      case "onCancel":
        return "text-orange-700 hover:bg-orange-50";
      case "onEdit":
        return "text-blue-700 hover:bg-blue-50";
      case "onModule":
        return "text-purple-700 hover:bg-purple-50";
      default:
        return "text-gray-700 hover:bg-gray-100";
    }
  };

  // Press Escape to clear search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && search) clearFilters();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [search]);

  return (
    <div className={`w-full flex flex-col gap-4 p-1 ${className}`}>
      {/* ===== TOOLBAR: search + filters + header actions ===== */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-emerald-100 shadow-sm">
        {enableSearch && (
          <div className="flex flex-1 flex-col lg:flex-row lg:items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 relative w-full lg:w-auto">
              <div className="relative w-full lg:min-w-[320px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={
                    typeof searchPlaceholders === "object"
                      ? typed
                      : searchPlaceholders || "Search..."
                  }
                  className={cn(
                    "w-full pr-10 py-2.5 text-sm",
                    "bg-gray-50/50 border border-gray-200",
                    "rounded-full transition-all duration-300 outline-none",
                    "focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500",
                    "hover:bg-white hover:border-emerald-200",
                    "placeholder:text-gray-400 font-medium"
                  )}
                  style={{ paddingLeft: "40px" }}
                />
                {search && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors bg-gray-50 rounded-full p-1"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {(dropdownFilters?.length > 0 || enablePagination) && (
              <div className="flex items-center gap-3 flex-wrap lg:ml-auto max-w-full">
                <div className="flex items-center gap-2 bg-gray-100/60 p-1.5 rounded-full flex-wrap shadow-sm border border-gray-200/50">
                  {dropdownFilters?.map((filter) => {
                    const isActive =
                      filters[filter.key] && filters[filter.key] !== "all";
                    return (
                      <div key={filter.key} className="min-w-[145px]">
                        <Select
                          value={filters[filter.key] || "all"}
                          onValueChange={(value) =>
                            handleDropdownChange(filter.key, value)
                          }
                        >
                          <SelectTrigger
                            className={cn(
                              "h-8 text-[11px] border-transparent rounded-full px-3 transition-all",
                              isActive
                                ? "bg-white text-emerald-800 shadow-sm font-bold"
                                : "bg-transparent text-gray-500 hover:text-gray-700"
                            )}
                          >
                            <SelectValue
                              placeholder={filter.placeholder || "Select"}
                            />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-emerald-100 shadow-lg">
                            {!filter.options?.some(
                              (opt) => opt.value === "all"
                            ) && (
                                <SelectItem
                                  value="all"
                                  className="text-[11px] font-medium"
                                >
                                  {filter.placeholder?.startsWith("Filter by")
                                    ? filter.placeholder
                                    : `All ${filter.placeholder || "Items"}`}
                                </SelectItem>
                              )}
                            {filter.options.map((opt) => (
                              <SelectItem
                                key={opt.value}
                                value={opt.value}
                                className="text-[11px]"
                              >
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                  {enablePagination && (
                    <div className="flex items-center gap-3 ml-2 pr-2 border-l border-gray-300 pl-3">
                      <span className="text-[10px] uppercase font-black tracking-tight text-gray-500 whitespace-nowrap opacity-80">
                        Limit:
                      </span>
                      <Select
                        value={pageSize.toString()}
                        onValueChange={handlePageSizeChange}
                      >
                        <SelectTrigger className="h-8 w-[70px] text-[11px] bg-transparent border-transparent font-bold text-gray-600 rounded-full">
                          <SelectValue placeholder={pageSize} />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-emerald-100">
                          {pageSizeOptions.map((size) => (
                            <SelectItem
                              key={size}
                              value={size.toString()}
                              className="text-[11px]"
                            >
                              {size.toLocaleString()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}


        <div className="flex gap-2 items-center flex-wrap xl:ml-auto">
          {headerActions}
          {enableExport && !selectedRows.length && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onExport?.(processedData)}
              className="gap-2 shrink-0"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export All</span>
              <span className="sm:hidden">Export</span>
            </Button>
          )}
        </div>

        {buttonFilters && buttonFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {filterVariant === "dropdown" ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 px-4 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold gap-2 shadow-sm"
                  >
                    <Filter className="h-4 w-4 text-slate-500" />
                    <span>
                      {Object.keys(filters).length > 0
                        ? buttonFilters.find(
                          (bf) => String(filters[bf.key]) === String(bf.value)
                        )?.label || "Select Filter"
                        : "Filter"}
                    </span>
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  {buttonFilters.map((bf, idx) => {
                    const Icon = bf.icon || null;
                    const active =
                      filters[bf.key] !== undefined &&
                      String(filters[bf.key]) === String(bf.value);
                    return (
                      <DropdownMenuItem
                        key={`${bf.key}-${idx}`}
                        onClick={() => toggleButtonFilter(bf)}
                        className={
                          active
                            ? "bg-blue-50 text-blue-700 font-bold"
                            : "text-slate-600"
                        }
                      >
                        {Icon && <Icon className="h-4 w-4 mr-2" />}
                        <span className="flex-1 text-sm">{bf.label}</span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              buttonFilters.map((bf, idx) => {
                const Icon = bf.icon || null;
                const active =
                  filters[bf.key] !== undefined &&
                  String(filters[bf.key]) === String(bf.value);
                return (
                  <button
                    key={`${bf.key}-${idx}`}
                    type="button"
                    onClick={() => toggleButtonFilter(bf)}
                    className={`group flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition
                      ${active
                        ? "bg-green-400/50 text-black"
                        : "bg-white text-gray-700 border-gray-300 hover:text-teal-700"
                      }
                    `}
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    <span>{bf.label}</span>
                  </button>
                );
              })
            )}

            {(Object.values(filters).some((v) => v) ||
              (enableSearch && search)) && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-bold hover:bg-red-50 hover:text-red-600 border border-slate-200 transition-all flex items-center gap-2 shadow-sm"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
          </div>
        )}
      </div>

      {/* ===== BULK ACTION BAR (when rows are selected) ===== */}
      {enableSelection && selectedRows.length > 0 && (
        <div className="flex flex-col md:flex-row justify-between items-center bg-teal-100 p-3 rounded gap-2 sticky top-0 z-20 shadow">
          <span className="text-sm font-medium">
            {selectedRows.length} selected
          </span>
          <div className="flex gap-2 flex-wrap">
            {bulkActions.length > 0 ? (
              bulkActions.map((action) => (
                <Button
                  key={action.label}
                  size="sm"
                  onClick={() => {
                    action.onClick(selectedRows);
                    setSelectedRows([]);
                  }}
                  className="bg-cyan-500 hover:bg-cyan-600"
                >
                  {action.label}
                </Button>
              ))
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedRows([])}
              >
                Deselect All
              </Button>
            )}
          </div>
        </div>
      )}

      {/* ===== THE TABLE ===== */}
      <div className="overflow-x-auto rounded-xl bg-white border border-emerald-100 shadow-sm">
        <table className="min-w-full divide-y divide-emerald-100">
          <thead className="bg-emerald-50/80 sticky top-0 z-10 backdrop-blur-md border-b border-emerald-100">
            <tr>
              {enableSelection && (
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedRows.length === paginatedData.length &&
                      paginatedData.length > 0
                    }
                    onChange={toggleAllRows}
                    className="rounded border-gray-300"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-emerald-900 cursor-pointer select-none hover:bg-emerald-100/50 transition-colors"
                  onClick={() => requestSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {sortConfig.key === col.key ? (
                      sortConfig.direction === "asc" ? (
                        <ArrowUp size={12} className="text-emerald-600" />
                      ) : (
                        <ArrowDown size={12} className="text-emerald-600" />
                      )
                    ) : null}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <AnimatePresence>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                Array(pageSize)
                  .fill(0)
                  .map((_, idx) => (
                    <tr key={idx} className="animate-pulse bg-gray-50">
                      {(enableSelection
                        ? [<td key="s" className="px-4 py-4" />]
                        : []
                      ).concat(
                        columns.map((col) => (
                          <td
                            key={col.key}
                            className="px-4 py-4 text-sm text-gray-600"
                          >
                            <div className="h-4 bg-gray-200 rounded w-3/4" />
                          </td>
                        ))
                      )}
                    </tr>
                  ))
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (enableSelection ? 1 : 0)}
                    className="py-16"
                  >
                    <div className="flex flex-col items-center text-gray-500">
                      <Layers className="h-10 w-10 mb-3 opacity-40" />
                      <p className="text-sm font-medium">No records found</p>
                      <p className="text-xs text-gray-400 mb-4">
                        Try adjusting your filters or search
                      </p>
                      {headerActions && (
                        <div className="mt-2 scale-90 opacity-90 hover:opacity-100 transition-opacity">
                          {headerActions}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => (
                  <motion.tr
                    key={row.id || idx}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    transition={{ duration: 0.2 }}
                    className={`transition-all duration-200 ease-in-out ${selectedRows.includes(row.id)
                      ? "bg-emerald-50"
                      : "bg-white"
                      } hover:bg-emerald-50/60 cursor-pointer border-b border-emerald-50/50`}
                    onClick={(e) => handleRowClick(row, e)}
                  >
                    {enableSelection && (
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selectedRows.includes(row.id)}
                          onChange={() => toggleRowSelection(row.id)}
                          className="rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-4 py-3 text-sm text-gray-800 whitespace-nowrap align-middle"
                      >
                        {col.actions ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                onClick={(e) => e.stopPropagation()}
                                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
                              >
                                <MoreVertical
                                  size={18}
                                  className="text-gray-500"
                                />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-36 min-w-fit"
                            >
                              {Object.entries(getRowActions(row)).map(
                                ([actionKey, actionFn]) => (
                                  <DropdownMenuItem
                                    key={actionKey}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      actionFn(row);
                                    }}
                                    className={getActionColorClass(actionKey)}
                                  >
                                    {getActionIcon(actionKey)}{" "}
                                    {getActionLabel(actionKey)}
                                  </DropdownMenuItem>
                                )
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : col.render ? (
                          col.render(row, search)
                        ) : (
                          highlightText(row[col.key], search)
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </tbody>
          </AnimatePresence>
        </table>
      </div>

      {/* ===== FOOTER: entry count + pagination controls ===== */}
      <div className="flex flex-col md:flex-row justify-between items-center text-sm gap-4">
        <div className="flex items-center gap-3">
          <p className="text-gray-600">
            Showing {effectiveTotalItems === 0 ? 0 : effectivePage * pageSize + 1}{" "}
            - {Math.min((effectivePage + 1) * pageSize, effectiveTotalItems)} of{" "}
            {effectiveTotalItems} entries
          </p>
          {!dropdownFilters?.length && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500 whitespace-nowrap">Show:</span>
              <Select
                value={pageSize.toString()}
                onValueChange={handlePageSizeChange}
              >
                <SelectTrigger className="h-8 w-20">
                  <SelectValue placeholder={pageSize} />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={size.toString()}>
                      {size.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex gap-2 items-center flex-wrap">
          <Button
            variant="outline"
            size="sm"
            disabled={effectivePage === 0}
            onClick={() => handlePageChange(0)}
            className="h-8 w-8 p-0 rounded-full"
          >
            {"<<"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={effectivePage === 0}
            onClick={() => handlePageChange(Math.max(effectivePage - 1, 0))}
            className="h-8 w-8 p-0 rounded-full"
          >
            <ChevronLeft size={16} />
          </Button>

          {(() => {
            const pages = [];
            if (totalPages <= 7) {
              for (let i = 0; i < totalPages; i++) pages.push(i);
            } else {
              pages.push(0);
              let start = Math.max(1, effectivePage - 1);
              let end = Math.min(totalPages - 2, effectivePage + 1);
              if (effectivePage <= 3) end = 4;
              else if (effectivePage >= totalPages - 4) start = totalPages - 5;
              if (start > 1) pages.push("ellipsis1");
              for (let i = start; i <= end; i++) pages.push(i);
              if (end < totalPages - 2) pages.push("ellipsis2");
              pages.push(totalPages - 1);
            }

            return pages.map((p, idx) => {
              if (p === "ellipsis1" || p === "ellipsis2") {
                return (
                  <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">
                    ...
                  </span>
                );
              }
              return (
                <Button
                  key={p}
                  variant={p === effectivePage ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(p)}
                  className="h-8 w-8 rounded-full"
                >
                  {p + 1}
                </Button>
              );
            });
          })()}

          <Button
            variant="outline"
            size="sm"
            disabled={effectivePage >= totalPages - 1}
            onClick={() =>
              handlePageChange(Math.min(effectivePage + 1, totalPages - 1))
            }
            className="h-8 w-8 p-0 rounded-full"
          >
            <ChevronRight size={16} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={effectivePage >= totalPages - 1}
            onClick={() => handlePageChange(totalPages - 1)}
            className="h-8 w-8 p-0 rounded-full"
          >
            {">>"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Highlights the matched search term inside a cell value
export const highlightText = (text, query) => {
  if (!query || !text) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  return String(text)
    .split(regex)
    .map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-yellow-200 text-black px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
};
