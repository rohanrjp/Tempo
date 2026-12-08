import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Choice } from "./Choice";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const invoking = document.activeElement as HTMLElement | null;
    d?.showModal();
    d?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      d?.close();
      if (invoking?.isConnected) invoking.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const controls = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])',
          ),
        ].filter((el) => el.getClientRects().length > 0);
        const first = controls[0],
          last = controls.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
    >
      <header>
        <h3>{title}</h3>
        <button aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function Table<T extends { id: number }>({
  rows,
  cols,
}: {
  rows: T[];
  cols: ColumnDef<T>[];
}) {
  const [sorting, set] = useState<SortingState>([]);
  const t = useReactTable({
    data: rows,
    getRowId: (row) => String(row.id),
    autoResetPageIndex: false,
    columns: cols,
    state: { sorting },
    onSortingChange: set,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
  });
  const rowIds = rows.map((row) => row.id).join(",");
  useEffect(() => {
    t.setPageIndex(0);
  }, [rowIds, t]);
  const sortable = t.getAllLeafColumns().filter((c) => c.getCanSort());
  const sorted = sortable.find((c) => c.id === sorting[0]?.id);
  return (
    <>
      <div className="record-tools">
        <Choice
          label="Sort records"
          value={sorted ? String(sorted.columnDef.header) : "Default order"}
          options={[
            "Default order",
            ...sortable.map((c) => String(c.columnDef.header)),
          ]}
          onChange={(label) => {
            const column = sortable.find((c) => c.columnDef.header === label);
            set(column ? [{ id: column.id, desc: false }] : []);
          }}
        />
        {sorted && (
          <button
            aria-label="Reverse sort order"
            onClick={() => sorted.toggleSorting(!sorting[0].desc)}
          >
            {sorting[0].desc ? "Descending" : "Ascending"}
          </button>
        )}
      </div>
      <div className="scroll">
        <table>
          <thead>
            {t.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th
                    key={h.id}
                    aria-sort={
                      h.column.getIsSorted() === "asc"
                        ? "ascending"
                        : h.column.getIsSorted() === "desc"
                          ? "descending"
                          : "none"
                    }
                  >
                    <button onClick={h.column.getToggleSortingHandler()}>
                      {flexRender(h.column.columnDef.header, h.getContext())}{" "}
                      {h.column.getIsSorted() === "desc" ? (
                        <ArrowDown size={14} />
                      ) : h.column.getIsSorted() === "asc" ? (
                        <ArrowUp size={14} />
                      ) : (
                        ""
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {t.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} data-label={String(c.column.columnDef.header)}>
                    {typeof c.column.columnDef.cell === "function"
                      ? c.column.columnDef.cell(c.getContext())
                      : flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="empty-state">
            No matching records. Try a different search or clear your filters.
          </p>
        )}
      </div>
      <p className="pagination-summary" aria-live="polite">
        {rows.length
          ? `${t.getState().pagination.pageIndex * 8 + 1}–${Math.min((t.getState().pagination.pageIndex + 1) * 8, rows.length)} of ${rows.length} · Page ${t.getState().pagination.pageIndex + 1} of ${Math.max(1, t.getPageCount())}`
          : "0 results"}
      </p>
      {rows.length > 8 && (
        <div className="actions">
          <button
            disabled={!t.getCanPreviousPage()}
            onClick={() => t.previousPage()}
          >
            Previous
          </button>
          <button disabled={!t.getCanNextPage()} onClick={() => t.nextPage()}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
export function Plot({
  values,
  unit,
  labels,
  runnerPace = false,
}: {
  values: number[];
  unit: string;
  labels?: string[];
  runnerPace?: boolean;
}) {
  return (
    <figure>
      <figcaption>
        {unit} · {values.length} observations
      </figcaption>
      <ResponsiveContainer width="100%" height={190}>
        <LineChart
          data={values.map((value, i) => ({
            i: labels?.[i] ?? `Session ${i + 1}`,
            value,
          }))}
        >
          <CartesianGrid stroke="var(--line)" strokeDasharray="2 4" />
          <XAxis stroke="var(--muted)" dataKey="i" />
          <YAxis
            tickFormatter={runnerPace ? pace : undefined}
            stroke="var(--muted)"
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(value) =>
              runnerPace ? `${pace(Number(value))} min/km` : String(value)
            }
            contentStyle={{
              background: "var(--surface)",
              color: "var(--ink)",
              borderColor: "var(--line)",
            }}
            itemStyle={{ color: "var(--blue)" }}
          />
          <Line
            dataKey="value"
            name={unit}
            stroke="var(--blue)"
            strokeWidth={2}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
export function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const pace = (s: number) =>
  Math.floor(Math.round(s) / 60) +
  ":" +
  String(Math.round(s) % 60).padStart(2, "0");

export const duration = (seconds: number) =>
  seconds >= 3600
    ? `${Math.floor(seconds / 3600)}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(Math.round(seconds) % 60).padStart(2, "0")}`
    : pace(seconds);
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span
      className="badge"
      data-state={String(children).toLowerCase().replaceAll(" ", "-")}
    >
      {children}
    </span>
  );
}
