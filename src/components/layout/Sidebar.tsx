import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import nexusLogo from "@/assets/nexus-logo.jpg";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardList,
  Settings,
  LogOut,
  TestTube,
  Receipt,
  BarChart3,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Search,
  PlusCircle,
  FileSearch,
  Package,
  IndianRupee,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface SubItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  subItems?: SubItem[];
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { 
    icon: Users, 
    label: "Patients", 
    path: "/dashboard/patients",
    subItems: [
      { label: "Create New Profile", path: "/dashboard/patients/create", icon: UserPlus },
      { label: "Existing Patient", path: "/dashboard/patients/existing", icon: Search },
    ]
  },
  { 
    icon: TestTube, 
    label: "Tests", 
    path: "/dashboard/tests",
    subItems: [
      { label: "Create", path: "/dashboard/tests/create", icon: PlusCircle },
      { label: "Get", path: "/dashboard/tests/get", icon: FileSearch },
    ]
  },
  { 
    icon: IndianRupee, 
    label: "Diagnostics", 
    path: "/dashboard/diagnostics",
    subItems: [
      { label: "Create", path: "/dashboard/diagnostics/create", icon: PlusCircle },
      { label: "Get", path: "/dashboard/diagnostics/get", icon: FileSearch },
    ]
  },
  { icon: FileText, label: "Reports", path: "/dashboard/reports" },
  { icon: Receipt, label: "Billing", path: "/dashboard/billing" },
  { icon: BarChart3, label: "Analytics", path: "/dashboard/analytics" },
  { icon: Package, label: "Inventory", path: "/dashboard/inventory" },
  { icon: ClipboardList, label: "Templates", path: "/dashboard/templates" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

const Sidebar = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<string[]>([]);

  const handleSignOut = async () => {
    await signOut();
  };

  const toggleMenu = (path: string) => {
    setOpenMenus(prev => 
      prev.includes(path) 
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  const isSubItemActive = (item: NavItem) => {
    if (!item.subItems) return false;
    return item.subItems.some(sub => location.pathname === sub.path);
  };

  const userInitials = user?.email?.substring(0, 2).toUpperCase() || "U";
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";

  return (
    <aside className="w-64 h-screen bg-card border-r border-sidebar-border flex flex-col sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden shadow-soft">
            <img src={nexusLogo} alt="Nexus" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Nexus</h1>
            <p className="text-xs text-muted-foreground">LIMS Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          item.subItems ? (
            <Collapsible 
              key={item.path}
              open={openMenus.includes(item.path) || isSubItemActive(item)}
              onOpenChange={() => toggleMenu(item.path)}
            >
              <CollapsibleTrigger className="w-full">
                <div
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                    isSubItemActive(item)
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-soft"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                  {(openMenus.includes(item.path) || isSubItemActive(item)) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-4 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <NavLink
                    key={subItem.path}
                    to={subItem.path}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )
                    }
                  >
                    <subItem.icon className="w-4 h-4" />
                    {subItem.label}
                  </NavLink>
                ))}
              </CollapsibleContent>
            </Collapsible>
          ) : (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          )
        ))}
      </nav>

      {/* User & Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">{userInitials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{userName}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;