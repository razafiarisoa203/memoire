import {
  AlignJustify,
  Globe,
  Landmark,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  TrendingUp,
} from 'lucide-react';
import { LuLayoutDashboard, LuMapPinHouse } from "react-icons/lu";
import React, { useContext, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { logout as ssoLogout } from '../utils/logout';
import { AuthContext } from '../context/AuthContext';
import { authService } from '../services/api/authService';

const COMMUNE_URL = "https://matac-commune.tsirylab.com/";
const COMMUNE_ROLES = ["admin", "service-technique", "maire", "chef-service-technique"];

const DEFAULT_MENU_ITEMS = [
  {
    title: 'Mes actions',
    icon: <TrendingUp className="w-5 h-5" />,
    path: '/dashboard',
  },
  {
    title: 'Alignement',
    icon: <AlignJustify className="w-5 h-5" />,
    path: '/alignement-list',
  },
  {
    title: "Prescription d'urbanisme",
    icon: <LuMapPinHouse className="w-5 h-5" />,
    path: '/prescription-urbanisme',
  },
  {
    title: 'Permis de remblai',
    icon: <Globe className="w-5 h-5" />,
    path: '/permis-remblai',
  },
];

const getRoleValue = (roleEntry) => {
  const role = roleEntry?.role || roleEntry;
  const value = role?.role_slug || role?.role_name || role?.name || role;
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/^role[_ -]/, "")
    : "";
};

const getRoleLabel = (roleEntry) => {
  const role = roleEntry?.role || roleEntry;
  const label = role?.role_name || role?.role_slug || role?.name || role;
  return typeof label === "string" ? label : "";
};


const Sidebar = ({
  isSidebarOpen,
  toggleSidebar,
  isMobile,
  menuItems: suppliedMenuItems,
  roleLabel,
  brandTitle = "MATAC",
  isCollapsed = false,
  onToggleCollapsed,
  topOffset = "top-22",
  fullHeight = false,
}) => {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const userRoles = useMemo(() => {
    const roles = [
      ...(Array.isArray(user?.roles) ? user.roles : user?.roles ? [user.roles] : []),
      ...(Array.isArray(user?.appUserRoles) ? user.appUserRoles : []),
      ...(Array.isArray(user?.userRoles) ? user.userRoles : []),
      ...(user?.role ? [user.role] : []),
    ];
    return roles.map((role) => ({
      value: getRoleValue(role),
      label: getRoleLabel(role),
    }));
  }, [user]);

  const roleValues = userRoles.map((role) => role.value);
  const isSuperAdmin = roleValues.some((role) =>
    ["superadmin", "super-admin", "super_admin", "super admin"].includes(role)
  );
  const hasAdminRole = roleValues.includes("admin");
  const hasBdluRole = roleValues.includes("bdlu");
  const hasCommuneAccess = roleValues.some((role) => COMMUNE_ROLES.includes(role));

  const roleMenuItems = useMemo(() => {
    const items = [...DEFAULT_MENU_ITEMS];
    if (isSuperAdmin) {
      items.unshift({
        title: "Super administration",
        icon: <Shield className="w-5 h-5" />,
        path: "/superadmin",
      });
    }
    if (hasAdminRole) {
      items.unshift({
        title: "Administration",
        icon: <Shield className="w-5 h-5" />,
        path: "/admin",
      });
    }
    if (hasBdluRole) {
      items.unshift({
        title: "Espace BDLU",
        icon: <LuMapPinHouse className="w-5 h-5" />,
        path: "/bdlu",
      });
    }
    if (hasCommuneAccess) {
      items.push({
        title: "Espace communal",
        icon: <Landmark className="w-5 h-5" />,
        onClick: () => {
          const token = authService.getToken();
          if (!token) {
            window.alert("Aucun token trouvé. Veuillez vous reconnecter.");
            return;
          }
          window.open(`${COMMUNE_URL}/auth?token=${token}`, "_blank");
        },
      });
    }
    return items;
  }, [hasAdminRole, hasBdluRole, hasCommuneAccess, isSuperAdmin]);

  const menuItems = suppliedMenuItems || roleMenuItems;
  const collapsed = Boolean(isCollapsed && !isMobile);

  const handleItemClick = (item) => {
    item.onClick?.();
    if (isMobile) toggleSidebar?.();
  };

  const handleLogout = async () => {
    try {
      await ssoLogout();
    } catch (error) {
      console.error('Erreur de déconnexion :', error);
    }
  };
  return (
    <div
      className={`
        fixed left-0 ${topOffset} ${fullHeight ? 'h-screen' : 'h-[calc(100vh-4rem)]'} bg-white dark:bg-gray-800 shadow-lg flex flex-col transition-all duration-300 z-40 border-r border-gray-200 dark:border-gray-700
        ${collapsed ? 'w-20' : 'w-64'}
        ${isMobile ? (isSidebarOpen ? 'translate-x-0' : '-translate-x-full') : ''}
      `}
    >
      {/* Header du sidebar */}
      <div className={`flex items-center border-b border-gray-200 dark:border-gray-700 ${collapsed ? 'justify-center p-3' : 'justify-between p-4'}`}>
        {!collapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              <LuLayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{brandTitle}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{roleLabel || userRoles[0]?.label || "Tableau de bord"}</p>
            </div>
          </div>
        )}
        {!isMobile && onToggleCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-700 dark:hover:text-white"
            aria-label={collapsed ? "Développer le menu" : "Réduire le menu"}
            title={collapsed ? "Développer le menu" : "Réduire le menu"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation - contenu scrollable */}
      <div className="flex-1 overflow-y-auto">
        <nav className="p-2">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const active =
                item.activeKey !== undefined
                  ? item.key === item.activeKey
                  : item.path === location.pathname;
              const className = `flex w-full items-center rounded-lg border-l-4 py-3 transition-all duration-200 ${
                collapsed ? 'justify-center px-2' : 'px-4'
              } ${
                active
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-500 shadow-sm'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border-transparent hover:border-gray-300'
              }`;
              const content = (
                <>
                  <span className={`flex-shrink-0 ${collapsed ? '' : 'mr-3'}`}>{item.icon}</span>
                  {!collapsed && <span className="font-medium text-sm">{item.title}</span>}
                </>
              );

              return (
                <li key={item.key || item.path || item.title}>
                  {item.path ? (
                    <Link
                      to={item.path}
                      onClick={() => handleItemClick(item)}
                      className={className}
                      title={collapsed ? item.title : undefined}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={className}
                      title={collapsed ? item.title : undefined}
                      aria-current={active ? "page" : undefined}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Footer - bouton déconnexion toujours visible */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center justify-center rounded-lg bg-red-500 py-3 text-white shadow-sm transition-all duration-200 hover:bg-red-600 hover:shadow-md ${collapsed ? 'px-2' : 'px-4'}`}
          title={collapsed ? "Déconnexion" : undefined}
        >
          <LogOut className={`h-4 w-4 ${collapsed ? '' : 'mr-2'}`} />
          {!collapsed && <span className="font-medium">Déconnexion</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
