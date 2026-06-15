import { Truck, Heart, MessageCircle, User, Users } from "lucide-react";
import { UserRole } from "./LandingPage";

interface BottomNavProps {
  active: string;
  onNavigate: (tab: string) => void;
  role: UserRole;
}

const BottomNav = ({ active, onNavigate, role }: BottomNavProps) => {
  const tabs = [
    { id: "swipe",   icon: role === "motorista" ? Truck : Users, label: role === "motorista" ? "Cargas" : "Motoristas" },
    { id: "matches", icon: Heart,         label: "Matches" },
    { id: "chat",    icon: MessageCircle, label: "Chat" },
    { id: "profile", icon: User,          label: "Perfil" },
  ];

  return (
    <>
      {/* Mobile: bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border z-50">
        <div className="flex justify-around py-1">
          {tabs.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className={`flex flex-col items-center gap-0.5 py-2 px-4 rounded-xl transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <tab.icon className={`w-5 h-5 ${isActive ? "drop-shadow-[0_0_8px_hsl(0,100%,42%)]" : ""}`} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Tablet/Desktop: left sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 z-50 glass border-r border-border flex-col pt-20 pb-4 w-20 lg:w-56">
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex items-center gap-3 mx-2 px-3 py-3 rounded-xl transition-colors mb-1 ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <tab.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "drop-shadow-[0_0_8px_hsl(0,100%,42%)]" : ""}`} />
              <span className="hidden lg:block text-sm font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default BottomNav;
