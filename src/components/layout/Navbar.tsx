import { motion } from "motion/react";
import { LayoutDashboard, Users, PlusCircle, FileText, LogOut, Sparkles, Settings, Briefcase } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Button } from "@/components/ui/button";

import { useProject } from "@/context/ProjectContext";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  const [user] = useAuthState(auth);
  const { resetSelection, setCurrentProject } = useProject();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "projects", label: "Projects", icon: Briefcase },
    { id: "create", label: "New Project", icon: PlusCircle },
    { id: "clients", label: "Clients", icon: Users },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="fixed left-0 top-0 z-50 flex h-full w-20 flex-col items-center border-r border-white/10 bg-black/50 py-8 backdrop-blur-2xl">
      <div className="mb-12 flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 p-2 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
        <Sparkles className="h-6 w-6 text-white" />
      </div>

      <div className="flex flex-1 flex-col gap-8">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === "create") {
                resetSelection();
                setCurrentProject(null);
              }
              setActiveTab(item.id);
            }}
            className={`group relative flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 ${
              activeTab === item.id ? "bg-white/10 text-white" : "text-white/40 hover:text-white"
            }`}
          >
            <item.icon className="h-6 w-6" />
            {activeTab === item.id && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute -left-1 h-6 w-1 rounded-full bg-white"
              />
            )}
            <span className="absolute left-20 scale-0 rounded-md bg-white px-2 py-1 text-xs font-medium text-black transition-all group-hover:scale-100">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {user && (
        <button
          onClick={() => auth.signOut()}
          className="flex h-12 w-12 items-center justify-center rounded-xl text-white/40 transition-all hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut className="h-6 w-6" />
        </button>
      )}
    </nav>
  );
}
