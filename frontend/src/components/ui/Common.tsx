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
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={title}>
      <header>
        <h3>{title}</h3>
        <button aria-label="Close" onClick={close}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function Table<T>({ rows, cols }: { rows: T[]; cols: ColumnDef<T>[] }) {
  const [sorting, set] = useState<SortingState>([]);
  const t = useReactTable({
    data: rows,
    columns: cols,
    state: { sorting },
    onSortingChange: set,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
  });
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
            {sorting[0].desc ? "Descending ↓" : "Ascending ↑"}
          </button>
        )}
      </div>
      <div className="scroll">
        <table>
          <thead>
            {t.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => (
                  <th key={h.id}>
                    <button onClick={h.column.getToggleSortingHandler()}>
                      {flexRender(h.column.columnDef.header, h.getContext())}{" "}
                      {h.column.getIsSorted() === "desc"
                        ? "↓"
                        : h.column.getIsSorted() === "asc"
                          ? "↑"
                          : ""}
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
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p>No matching records.</p>}
      </div>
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
export function Plot({ values, unit }: { values: number[]; unit: string }) {
  return (
    <figure>
      <figcaption>
        {unit} · {values.length} observations
      </figcaption>
      <ResponsiveContainer width="100%" height={190}>
        <LineChart data={values.map((value, i) => ({ i: i + 1, value }))}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="2 4" />
          <XAxis stroke="var(--muted)" dataKey="i" />
          <YAxis stroke="var(--muted)" domain={["auto", "auto"]} />
          <Tooltip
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
