import { useContext, useEffect, useState } from "react";
import { ArrowRight, Layers3, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { Navigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { hasAdminRole, isAdmin, isBdlu, isSuperAdmin } from "../utils/roleUtils";
import { roleService } from "../services/api/roleService";

const AccessCard = ({
  title,
  description,
  icon,
  to,
  status,
  disabled,
  actionLabel = "Accéder à cet espace",
  disabledLabel = "Accès non attribué",
}) => {
  const content = (
    <>
      <div className="flex items-start justify-between gap-4">
        <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${disabled ? "bg-slate-100 text-slate-400" : "bg-green-100 text-green-800"}`}>
          {icon}
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${disabled ? "bg-slate-100 text-slate-500" : "bg-green-50 text-green-800"}`}>
          {status}
        </span>
      </div>
      <h2 className={`mt-5 text-lg font-bold ${disabled ? "text-slate-500" : "text-slate-900"}`}>{title}</h2>
      <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">{description}</p>
      <span className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${disabled ? "text-slate-400" : "text-green-800"}`}>
        {disabled ? disabledLabel : actionLabel}
        {!disabled && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
      </span>
    </>
  );

  return to && !disabled ? (
    <Link
      to={to}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
    >
      {content}
    </Link>
  ) : (
    <article aria-disabled="true" className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
      {content}
    </article>
  );
};

const AccessSelectionPage = () => {
  const auth = useContext(AuthContext);
  const [assignedRoles, setAssignedRoles] = useState([]);
  const [roleLookup, setRoleLookup] = useState({ loading: true, error: null });
  const user = auth?.user;
  const userId = user?.user_id || user?.userId || user?.id || user?.sub;

  useEffect(() => {
    if (!user) {
      setRoleLookup({ loading: false, error: null });
      return undefined;
    }

    if (isAdmin(user)) {
      setRoleLookup({ loading: false, error: null });
      return undefined;
    }

    if (!userId) {
      setRoleLookup({
        loading: false,
        error: new Error("L’identifiant utilisateur est absent."),
      });
      return undefined;
    }

    let active = true;
    setRoleLookup({ loading: true, error: null });
    roleService.getUserRoles(userId)
      .then((roles) => {
        if (!active) return;
        setAssignedRoles(roles);
        setRoleLookup({ loading: false, error: null });
      })
      .catch((error) => {
        if (!active) return;
        setRoleLookup({ loading: false, error });
      });

    return () => {
      active = false;
    };
  }, [user, userId]);

  if (!auth) return null;
  if (!auth.isAuthenticated()) return <Navigate to="/" replace />;

  const { isProfileComplete } = auth;
  const roleAwareUser = {
    ...user,
    roles: [
      ...(Array.isArray(user?.roles) ? user.roles : user?.roles ? [user.roles] : []),
      ...assignedRoles,
    ],
  };
  const superAdmin = isSuperAdmin(roleAwareUser);
  const admin = hasAdminRole(roleAwareUser);
  const bdlu = isBdlu(roleAwareUser);
  const checkingSuperAdmin = roleLookup.loading && !isSuperAdmin(user);
  const checkingAdmin = roleLookup.loading && !hasAdminRole(user);
  const checkingBdlu = roleLookup.loading && !isBdlu(user);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f8f5] px-4 py-10 text-slate-900">
      <div className="w-full max-w-5xl">
        <header className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-green-800">MATAC · Toliara I</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Choisissez votre espace</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Sélectionnez l’espace correspondant à votre rôle pour continuer.
          </p>
        </header>

        <section aria-label="Espaces disponibles" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AccessCard
            title="Super Admin"
            description="Gérer les utilisateurs, les rôles, les permissions et l’audit de la plateforme."
            icon={<ShieldCheck className="h-6 w-6" aria-hidden="true" />}
            to={superAdmin ? "/superadmin" : undefined}
            status={superAdmin ? "Autorisé" : checkingSuperAdmin ? "Vérification…" : roleLookup.error ? "À vérifier" : "Restreint"}
            disabled={!superAdmin}
            disabledLabel={checkingSuperAdmin ? "Vérification de vos droits…" : roleLookup.error ? "Impossible de vérifier" : "Accès non attribué"}
          />
          <AccessCard
            title="Administrateur"
            description="Accéder au service communal et coordonner les espaces métiers."
            icon={<LockKeyhole className="h-6 w-6" aria-hidden="true" />}
            to={admin ? "/admin" : undefined}
            status={admin ? "Autorisé" : checkingAdmin ? "Vérification…" : roleLookup.error ? "À vérifier" : "Restreint"}
            disabled={!admin}
            disabledLabel={checkingAdmin ? "Vérification de vos droits…" : roleLookup.error ? "Impossible de vérifier" : "Accès non attribué"}
          />
          <AccessCard
            title="BDLU"
            description="Gérer les couches, les fiches techniques et le suivi des actions des services."
            icon={<Layers3 className="h-6 w-6" aria-hidden="true" />}
            to={bdlu ? "/bdlu" : undefined}
            status={bdlu ? "Autorisé" : checkingBdlu ? "Vérification…" : roleLookup.error ? "À vérifier" : "Restreint"}
            disabled={!bdlu}
            disabledLabel={checkingBdlu ? "Vérification de vos droits…" : roleLookup.error ? "Impossible de vérifier" : "Accès non attribué"}
          />
          <AccessCard
            title="Citoyen"
            description="Accéder à l’espace utilisateur et aux services disponibles."
            icon={<UserRound className="h-6 w-6" aria-hidden="true" />}
            to={isProfileComplete ? "/dashboard" : "/register-complete"}
            status={isProfileComplete ? "Autorisé" : "Profil à compléter"}
            disabled={false}
            actionLabel={isProfileComplete ? "Accéder à cet espace" : "Compléter mon profil"}
          />
        </section>

        {roleLookup.error && (
          <p role="alert" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Impossible de vérifier les rôles attribués à votre compte. L’accès citoyen reste disponible ; contactez l’administrateur si vous possédez aussi un rôle Admin ou Super Admin.
          </p>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Les espaces restreints nécessitent les autorisations correspondantes sur votre compte.
        </p>
      </div>
    </main>
  );
};

export default AccessSelectionPage;
