import React from "react";

const DataTable = ({
  columns,
  rows,
  rowKey = "id",
  loading = false,
  emptyMessage = "Aucun élément à afficher.",
}) => {
  const getKey = (row, index) =>
    typeof rowKey === "function" ? rowKey(row, index) : row?.[rowKey] ?? index;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {loading ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">
          Chargement...
        </div>
      ) : rows.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${
                      column.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => (
                <tr
                  key={getKey(row, index)}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-5 py-4 text-sm text-slate-700 ${
                        column.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {column.render
                        ? column.render(row)
                        : row?.[column.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DataTable;
