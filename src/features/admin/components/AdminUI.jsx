import { AlertCircle, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export const PageHeader = ({ title, description, actions }) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const Panel = ({ title, description, action, children, className = "" }) => (
  <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
    {(title || action) && (
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {title && <h2 className="font-semibold text-slate-900">{title}</h2>}
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-5">{children}</div>
  </section>
);

export const ErrorNotice = ({ error, onRetry }) => (
  <div role="alert" className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
    <div className="min-w-0 flex-1">
      <p className="font-semibold">Une erreur est survenue</p>
      <p className="mt-1 text-sm">{error?.message || "Impossible de charger les données."}</p>
      {error?.status && <p className="mt-1 text-xs">Code serveur : {error.status}</p>}
      {error?.details && (
        <ul className="mt-2 list-inside list-disc text-xs">
          {(Array.isArray(error.details)
            ? error.details
            : Object.entries(error.details).map(([field, messages]) => `${field} : ${Array.isArray(messages) ? messages.join(", ") : messages}`)
          ).map((detail, index) => <li key={index}>{typeof detail === "string" ? detail : detail.message || JSON.stringify(detail)}</li>)}
        </ul>
      )}
      {error?.status === 401 && <Link to="/connexion" className="mt-2 inline-block text-sm font-semibold underline underline-offset-2">Se reconnecter</Link>}
      {error?.status === 403 && <Link to="/403" className="mt-2 inline-block text-sm font-semibold underline underline-offset-2">Consulter les accès refusés</Link>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 text-sm font-semibold underline underline-offset-2">
          Réessayer
        </button>
      )}
    </div>
  </div>
);

export const LoadingState = ({ label = "Chargement des données…" }) => (
  <div role="status" className="space-y-3" aria-label={label}>
    <span className="sr-only">{label}</span>
    <div className="flex items-center gap-2 text-sm text-slate-500">
      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </div>
    <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
    <div className="h-40 animate-pulse rounded-lg bg-slate-100" />
  </div>
);

export const StatusBadge = ({ status }) => {
  const normalized = String(status || "").toUpperCase();
  const isActive = ["ACTIF", "ACTIVE", "ACTIVÉ", "DISPONIBLE", "TERMINÉ", "VISIBLE"].includes(normalized);
  const isPending = ["EN ATTENTE", "À L’ÉTUDE", "EN COURS", "PENDING"].includes(normalized);
  const text = status || "Inconnu";
  const colors = isActive
    ? "bg-emerald-50 text-emerald-800 ring-emerald-600/20"
    : isPending
      ? "bg-amber-50 text-amber-800 ring-amber-600/20"
      : "bg-slate-100 text-slate-700 ring-slate-600/20";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${colors}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {text}
    </span>
  );
};

export const Modal = ({ title, children, onClose, size = "max-w-xl" }) => {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusable?.[0]?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        className={`max-h-[90vh] w-full ${size} overflow-y-auto rounded-xl bg-white shadow-2xl`}
      >
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <h2 id="admin-modal-title" className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer la fenêtre" className="rounded-md p-2 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <div className="p-5">{children}</div>
      </section>
    </div>
  );
};

export const EmptyState = ({ children = "Aucun élément à afficher." }) => (
  <p className="py-10 text-center text-sm text-slate-500">{children}</p>
);

export const DataTable = ({ columns, rows, rowKey, emptyMessage }) => (
  <>
    <div className="overflow-x-auto">
      <table className="admin-table">
        <thead>
          <tr>{columns.map((column) => <th scope="col" key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey ? rowKey(row) : row.id || index}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {!rows.length && <EmptyState>{emptyMessage}</EmptyState>}
  </>
);

export const FieldError = ({ children }) =>
  children ? <p role="alert" className="mt-1 text-xs text-red-700">{children}</p> : null;
