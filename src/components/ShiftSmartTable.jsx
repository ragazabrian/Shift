/* Shift OS · Universal Editable, Draggable-Column, Resizable, Sortable Smart Table
 * Drag column headers to reorder · Resize column widths · Show/Hide columns · Click to sort · Inline cell editing · CSV export
 * Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.
 */
import React, { useMemo, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Download01Icon,
  RefreshIcon,
  SlidersHorizontalIcon
} from "@hugeicons/core-free-icons";
import { buildCsv, triggerDownload } from "../services/phPayrollEngine.js";

export default function ShiftSmartTable({
  tableId,
  columns,
  rows,
  rowKey = "id",
  onCellEdit,
  renderFooter,
  emptyTitle = "No records found",
  emptySub = "Try adjusting your filters or adding a new record.",
  exportFilename = "shift_table_export.csv",
  onNotify
}) {
  const defaultOrder = useMemo(() => columns.map((c) => c.key), [columns]);
  const [colOrder, setColOrder] = useState(defaultOrder);
  const [hiddenKeys, setHiddenKeys] = useState({});
  const [colWidths, setColWidths] = useState({});
  const [sortSpec, setSortSpec] = useState({ key: null, dir: "asc" });
  const [dragKey, setDragKey] = useState(null);
  const [overKey, setOverKey] = useState(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [editingCell, setEditingCell] = useState(null); // { rowId, colKey, val }
  const resizeRef = useRef(null);

  const colMap = useMemo(() => {
    const m = {};
    columns.forEach((c) => { m[c.key] = c; });
    return m;
  }, [columns]);

  // Keep colOrder synced if columns prop changes
  const orderedCols = useMemo(() => {
    const present = colOrder.filter((k) => colMap[k]);
    const missing = columns.map((c) => c.key).filter((k) => !present.includes(k));
    return [...present, ...missing].map((k) => colMap[k]);
  }, [colOrder, colMap, columns]);

  const visibleCols = useMemo(
    () => orderedCols.filter((c) => !hiddenKeys[c.key]),
    [orderedCols, hiddenKeys]
  );

  const sortedRows = useMemo(() => {
    if (!sortSpec.key) return rows;
    const col = colMap[sortSpec.key];
    const dir = sortSpec.dir === "desc" ? -1 : 1;
    return [...rows].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sortSpec.key];
      const bv = col?.sortValue ? col.sortValue(b) : b[sortSpec.key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
    });
  }, [rows, sortSpec, colMap]);

  const toggleSort = (key) => {
    setSortSpec((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: "asc" };
    });
  };

  const moveColumn = (key, delta) => {
    const keys = orderedCols.map((c) => c.key);
    const idx = keys.indexOf(key);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= keys.length) return;
    const copy = [...keys];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setColOrder(copy);
  };

  const handleDrop = (targetKey) => {
    if (!dragKey || dragKey === targetKey) {
      setDragKey(null);
      setOverKey(null);
      return;
    }
    const keys = orderedCols.map((c) => c.key);
    const from = keys.indexOf(dragKey);
    const to = keys.indexOf(targetKey);
    if (from >= 0 && to >= 0) {
      const copy = [...keys];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      setColOrder(copy);
      onNotify?.(`Moved column "${colMap[dragKey]?.label}"`);
    }
    setDragKey(null);
    setOverKey(null);
  };

  const startResize = (e, key) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const th = e.currentTarget.parentElement;
    const startW = colWidths[key] || (th ? th.offsetWidth : 130);
    resizeRef.current = { key, startX, startW };

    const onMove = (ev) => {
      if (!resizeRef.current) return;
      const nextW = Math.max(76, resizeRef.current.startW + (ev.clientX - resizeRef.current.startX));
      setColWidths((prev) => ({ ...prev, [resizeRef.current.key]: nextW }));
    };
    const onUp = () => {
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const commitEdit = () => {
    if (!editingCell || !onCellEdit) {
      setEditingCell(null);
      return;
    }
    const col = colMap[editingCell.colKey];
    const val = col?.editType === "number" ? Number(editingCell.val || 0) : editingCell.val;
    onCellEdit(editingCell.rowId, editingCell.colKey, val);
    setEditingCell(null);
  };

  const exportOrderedCsv = () => {
    const exportable = visibleCols.filter((c) => !c.noExport);
    const headers = exportable.map((c) => c.label);
    const dataRows = sortedRows.map((r) =>
      exportable.map((c) => (c.exportValue ? c.exportValue(r) : r[c.key] ?? ""))
    );
    triggerDownload(exportFilename, buildCsv(headers, dataRows));
    onNotify?.(`Exported ${sortedRows.length} rows (${exportable.length} ordered columns).`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Smart Table Toolbar: Drag Hint + Column Manager + Density + CSV Export */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <span style={{ fontSize: 11.5, color: "var(--brix-muted)" }}>
          Drag headers to reorder · Drag edge to resize · Click editable cells to edit inline
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, position: "relative", flexWrap: "wrap" }}>
          <button
            type="button"
            className="shift-filter-chip"
            onClick={() => setCompact((c) => !c)}
          >
            {compact ? "Comfortable" : "Compact"}
          </button>
          <button
            type="button"
            className={`shift-filter-chip ${managerOpen ? "is-active" : ""}`}
            onClick={() => setManagerOpen((v) => !v)}
          >
            <HugeiconsIcon icon={SlidersHorizontalIcon} size={13} /> Columns ({visibleCols.length}/{orderedCols.length})
          </button>
          <button type="button" className="shift-filter-chip" onClick={exportOrderedCsv}>
            <HugeiconsIcon icon={Download01Icon} size={13} /> CSV
          </button>

          {managerOpen && (
            <div className="shift-col-manager" role="dialog" aria-label="Manage Columns">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 12.5 }}>Arrange &amp; Toggle Columns</strong>
                <button
                  type="button"
                  className="shift-filter-chip"
                  onClick={() => { setColOrder(defaultOrder); setHiddenKeys({}); setColWidths({}); }}
                >
                  <HugeiconsIcon icon={RefreshIcon} size={11} /> Reset
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 260, overflowY: "auto" }}>
                {orderedCols.map((c, idx) => {
                  const isVis = !hiddenKeys[c.key];
                  return (
                    <div key={c.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "5px 8px", borderRadius: 10, background: "var(--brix-surface-2)", fontSize: 12 }}>
                      <button
                        type="button"
                        onClick={() => setHiddenKeys((prev) => ({ ...prev, [c.key]: !prev[c.key] }))}
                        style={{ border: "none", background: "transparent", color: isVis ? "var(--brix-ink)" : "var(--brix-muted)", textDecoration: isVis ? "none" : "line-through", cursor: "pointer", padding: 0, fontFamily: "inherit", textAlign: "left", flex: 1 }}
                      >
                        {isVis ? "● " : "○ "}{c.label}
                      </button>
                      <div style={{ display: "flex", gap: 3 }}>
                        <button type="button" className="shift-hist-btn" style={{ width: 22, height: 22 }} disabled={idx === 0} onClick={() => moveColumn(c.key, -1)} aria-label={`Move ${c.label} left`}>
                          <HugeiconsIcon icon={ArrowLeft01Icon} size={11} />
                        </button>
                        <button type="button" className="shift-hist-btn" style={{ width: 22, height: 22 }} disabled={idx === orderedCols.length - 1} onClick={() => moveColumn(c.key, 1)} aria-label={`Move ${c.label} right`}>
                          <HugeiconsIcon icon={ArrowRight01Icon} size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="shift-table-wrap">
        <table className={`shift-table ${compact ? "is-compact" : ""}`} data-table-id={tableId}>
          <thead>
            <tr>
              {visibleCols.map((c) => {
                const isOver = overKey === c.key && dragKey !== c.key;
                const isSorted = sortSpec.key === c.key;
                return (
                  <th
                    key={c.key}
                    draggable
                    onDragStart={() => setDragKey(c.key)}
                    onDragOver={(e) => { e.preventDefault(); setOverKey(c.key); }}
                    onDragLeave={() => setOverKey(null)}
                    onDrop={() => handleDrop(c.key)}
                    onDragEnd={() => { setDragKey(null); setOverKey(null); }}
                    onClick={() => c.sortable !== false && toggleSort(c.key)}
                    className={`${c.align === "right" ? "num" : ""} shift-th-draggable ${isOver ? "is-drop-target" : ""}`}
                    style={{ width: colWidths[c.key] ? `${colWidths[c.key]}px` : undefined, position: "relative" }}
                    title="Drag to reorder column · Click to sort"
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <span style={{ opacity: 0.45, fontSize: 10 }}>⋮⋮</span>
                      <span>{c.label}</span>
                      {isSorted && <span style={{ color: "#296ef1", fontSize: 10 }}>{sortSpec.dir === "asc" ? "▲" : "▼"}</span>}
                    </span>
                    <span
                      className="shift-col-resizer"
                      onMouseDown={(e) => startResize(e, c.key)}
                      onClick={(e) => e.stopPropagation()}
                      aria-hidden="true"
                    />
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((r) => {
              const rId = r[rowKey];
              return (
                <tr key={rId}>
                  {visibleCols.map((c) => {
                    const isEditing = editingCell && editingCell.rowId === rId && editingCell.colKey === c.key;
                    if (isEditing) {
                      return (
                        <td key={c.key} className={c.align === "right" ? "num" : ""}>
                          <input
                            type={c.editType || "text"}
                            autoFocus
                            className="shift-input shift-cell-input"
                            style={{ width: "100%", minWidth: 74, textAlign: c.align === "right" ? "right" : "left" }}
                            value={editingCell.val}
                            onChange={(e) => setEditingCell((s) => ({ ...s, val: e.target.value }))}
                            onBlur={commitEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitEdit();
                              if (e.key === "Escape") setEditingCell(null);
                            }}
                          />
                        </td>
                      );
                    }
                    const canInlineEdit = Boolean(c.editable && onCellEdit);
                    return (
                      <td
                        key={c.key}
                        className={`${c.align === "right" ? "num" : ""} ${canInlineEdit ? "shift-td-editable" : ""}`}
                        onClick={canInlineEdit ? () => setEditingCell({ rowId: rId, colKey: c.key, val: c.editValue ? c.editValue(r) : (r[c.key] ?? "") }) : undefined}
                        title={canInlineEdit ? "Click to edit inline" : undefined}
                      >
                        {c.render ? c.render(r) : String(r[c.key] ?? "")}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {sortedRows.length === 0 && (
              <tr>
                <td colSpan={visibleCols.length || 1} style={{ textAlign: "center", padding: "32px 16px", color: "var(--brix-muted)" }}>
                  <div style={{ fontWeight: 600, color: "var(--brix-ink)", marginBottom: 4 }}>{emptyTitle}</div>
                  <div>{emptySub}</div>
                </td>
              </tr>
            )}
          </tbody>
          {renderFooter && <tfoot>{renderFooter(visibleCols)}</tfoot>}
        </table>
      </div>
    </div>
  );
}
