/**
 * Export Helper Utility for Admin Panel
 * Provides PDF and Excel export functionality for table data.
 * Pattern follows the healthcare frontend's downloadHelper + PdfGenerator approach.
 */

/**
 * Export data as a styled PDF file using jsPDF + autoTable.
 * All rows are exported across multiple pages automatically.
 *
 * @param {Array<Object>} data      – Rows to export (array of plain objects)
 * @param {Array<Object>} columns   – Column definitions: { key, header }
 * @param {string}        title     – Report title shown in the PDF header
 */
export const exportToPDF = async (data, columns, title = "Report") => {
  if (!data?.length) {
    alert("No data available to export.");
    return;
  }

  try {
    const jsPDFModule = await import("jspdf");
    const autoTableModule = await import("jspdf-autotable");

    const jsPDF = jsPDFModule.jsPDF || jsPDFModule.default;
    // autoTable can be at .default.default, .default, or the module itself
    const autoTableFn =
      typeof autoTableModule.default === "function"
        ? autoTableModule.default
        : typeof autoTableModule.default?.default === "function"
          ? autoTableModule.default.default
          : null;

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
      putOnlyUsedFonts: true,
      compress: true,
    });

    const today = new Date().toISOString().split("T")[0];
    const currentTime = new Date().toLocaleTimeString();

    // ── Header (first page only) ────────────────────────────
    doc.setFontSize(20);
    doc.setTextColor(16, 85, 68);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(108, 117, 125);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleDateString()} ${currentTime}`, 14, 30);
    doc.text(`Total Records: ${data.length}`, 14, 36);
    doc.text("PatientGPT Admin Panel", 14, 42);

    // ── Prepare table columns & rows ────────────────────────
    const visibleCols = columns.filter((c) => c.key !== "actions");
    const headers = visibleCols.map((c) => c.header || c.key);
    const keys = visibleCols.map((c) => c.key);

    const tableData = data.map((row) =>
      keys.map((key) => {
        const val = row[key];
        if (val === null || val === undefined) return "N/A";
        if (key === "expiry" || key === "createdAt" || key === "updatedAt") {
          const d = new Date(val);
          return isNaN(d.getTime())
            ? String(val)
            : d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
        }
        const str = String(val);
        return str.length > 60 ? str.substring(0, 60) + "…" : str;
      })
    );

    // ── Render table across all pages ───────────────────────
    const tableOptions = {
      head: [headers],
      body: tableData,
      startY: 50,
      margin: { top: 20, left: 14, right: 14, bottom: 25 },
      showHead: "everyPage",
      tableWidth: "auto",
      styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: "linebreak",
        cellWidth: "auto",
        minCellHeight: 8,
        font: "helvetica",
        lineColor: [200, 200, 200],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [16, 85, 68],
        textColor: 255,
        fontStyle: "bold",
        fontSize: 9,
        halign: "left",
        lineWidth: 0.1,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: 50,
        lineWidth: 0.1,
      },
      alternateRowStyles: {
        fillColor: [240, 253, 244],
      },
      didDrawPage: (hookData) => {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.setFont("helvetica", "normal");
        const pageCount = doc.internal.getNumberOfPages();
        doc.text(
          `Page ${hookData.pageNumber} of ${pageCount}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 15,
          { align: "center" }
        );
        doc.text(
          `Confidential – © ${new Date().getFullYear()} PatientGPT Admin Panel`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: "center" }
        );
      },
    };

    // Try the explicit function call first, then fall back to prototype method
    if (autoTableFn) {
      autoTableFn(doc, tableOptions);
    } else if (typeof doc.autoTable === "function") {
      doc.autoTable(tableOptions);
    } else {
      throw new Error("jspdf-autotable plugin could not be loaded.");
    }

    doc.save(`${title.replace(/\s+/g, "_")}_${today}.pdf`);
  } catch (err) {
    console.error("PDF export failed:", err);
    alert("Failed to generate PDF: " + (err?.message || err));
  }
};

/**
 * Export data as an Excel (.xlsx) file using SheetJS.
 *
 * @param {Array<Object>} data      – Rows to export
 * @param {Array<Object>} columns   – Column definitions: { key, header }
 * @param {string}        title     – Filename / sheet name
 */
export const exportToExcel = async (data, columns, title = "Report") => {
  if (!data?.length) {
    alert("No data available to export.");
    return;
  }

  try {
    const XLSX = await import("xlsx");
    const { saveAs } = await import("file-saver");

    const keys = columns.filter((c) => c.key !== "actions").map((c) => c.key);
    const headers = columns.filter((c) => c.key !== "actions").map((c) => c.header || c.key);

    // Build the worksheet data: header row + value rows
    const wsData = [
      headers,
      ...data.map((row) =>
        keys.map((key) => {
          const val = row[key];
          if (val === null || val === undefined) return "N/A";
          if (key === "expiry" || key === "createdAt" || key === "updatedAt") {
            const d = new Date(val);
            return isNaN(d.getTime()) ? String(val) : d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
          }
          return String(val);
        })
      ),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(wsData);

    // Auto-width columns
    const colWidths = headers.map((h, i) => {
      const maxLen = Math.max(
        h.length,
        ...data.map((row) => String(row[keys[i]] ?? "").length)
      );
      return { wch: Math.min(maxLen + 4, 40) };
    });
    worksheet["!cols"] = colWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, title.substring(0, 31));

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const today = new Date().toISOString().split("T")[0];
    saveAs(blob, `${title.replace(/\s+/g, "_")}_${today}.xlsx`);
  } catch (err) {
    console.error("Excel export failed:", err);
    alert("Failed to generate Excel file. Please try again.");
  }
};
