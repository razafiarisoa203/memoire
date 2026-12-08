const RolePagePlaceholder = ({ roleName }) => (
  <main className="min-h-screen bg-gray-50 p-8">
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900">
        Tableau de bord {roleName}
      </h1>
      <p className="mt-2 text-gray-600">
        L’espace de ce rôle sera développé ici.
      </p>
    </div>
  </main>
);

export default RolePagePlaceholder;
