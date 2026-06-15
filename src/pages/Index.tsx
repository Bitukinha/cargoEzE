import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, User, Star, Shield, Building2, LogOut } from "lucide-react";
import LandingPage, { UserRole } from "@/components/LandingPage";
import DriverSwipeView from "@/components/swipe/DriverSwipeView";
import CarrierSwipeView from "@/components/swipe/CarrierSwipeView";
import ChatView from "@/components/chat/ChatView";
import TruckDialog from "@/components/truck/TruckDialog";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import ThemeToggle from "@/components/ThemeToggle";

const logoUrl = "/cargoo-logo.png";

const ProfileView = () => {
  const { user, role, signOut } = useAuth();
  const [showTruck, setShowTruck] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    toast.success("Sessão encerrada");
    navigate("/");
  };

  return (
    <div className="pt-6 pb-24 px-4 max-w-lg mx-auto">
      <h2 className="text-3xl font-display text-gradient mb-6 text-center">MEU PERFIL</h2>
      <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center">
            {role === "motorista" ? <User className="w-10 h-10 text-primary-foreground" /> : <Building2 className="w-10 h-10 text-primary-foreground" />}
          </div>
          <div className="min-w-0">
            <h3 className="text-foreground font-display text-2xl">{user?.name}</h3>
            <p className="text-muted-foreground text-sm">{role === "motorista" ? "Motorista" : "Transportadora"}</p>
            {user?.email && <p className="text-muted-foreground text-xs truncate">{user.email}</p>}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { icon: Star, label: "Avaliação", value: "—" },
            { icon: Truck, label: role === "motorista" ? "Fretes" : "Cargas", value: "—" },
            { icon: Shield, label: "Verificado", value: "✓" },
          ].map((s) => (
            <div key={s.label} className="bg-secondary rounded-xl p-3">
              <s.icon className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-foreground font-bold text-lg">{s.value}</p>
              <p className="text-muted-foreground text-xs">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {role === "motorista" && (
            <button onClick={() => setShowTruck(true)} className="w-full bg-secondary text-foreground text-left px-4 py-3 rounded-xl hover:bg-primary/10 flex items-center gap-3">
              <Truck className="w-4 h-4 text-primary" /> Meu Caminhão
            </button>
          )}
          <button onClick={handleLogout} className="w-full bg-secondary text-foreground text-left px-4 py-3 rounded-xl hover:bg-primary/10 flex items-center gap-3">
            <LogOut className="w-4 h-4 text-primary" /> Sair
          </button>
        </div>
      </div>
      {showTruck && <TruckDialog onClose={() => setShowTruck(false)} />}
    </div>
  );
};

const MatchesQuick = () => {
  const { role } = useAuth();
  return (
    <div className="pt-6 pb-24 px-4 max-w-lg mx-auto text-center">
      <h2 className="text-3xl font-display text-gradient mb-6">SEUS MATCHES</h2>
      <div className="bg-card border border-border rounded-2xl p-8">
        <p className="text-muted-foreground">Veja seus matches na aba <span className="text-primary font-display">CHAT</span></p>
        <p className="text-muted-foreground text-sm mt-2">
          {role === "motorista"
            ? "Sempre que der match em uma carga, o chat abre automaticamente."
            : "Sempre que um motorista se interessar pelo seu frete, aparece aqui."}
        </p>
      </div>
    </div>
  );
};

const Index = () => {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("swipe");

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">Carregando...</div>;
  }

  if (!user) {
    return (
      <>
        <LandingPage onStart={(r?: UserRole) => navigate(r ? `/auth?role=${r}` : "/auth")} />
        <Footer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="glass fixed top-0 left-0 right-0 z-50 border-b border-border">
        <div className="md:pl-20 lg:pl-56 flex items-center justify-between py-2 px-4">
          <img src={logoUrl} alt="CARGOO" className="h-9 w-auto mix-blend-multiply dark:mix-blend-normal dark:invert" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">{role}</span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="pt-16 pb-20 md:pb-4 md:pl-20 lg:pl-56">
        <div className="max-w-2xl mx-auto">
          {activeTab === "swipe" && (role === "motorista" ? <DriverSwipeView /> : <CarrierSwipeView />)}
          {activeTab === "matches" && <MatchesQuick />}
          {activeTab === "chat" && <ChatView />}
          {activeTab === "profile" && <ProfileView />}
          <p className="text-center text-muted-foreground text-xs py-4">© Novaes Tech 2026</p>
        </div>
      </main>

      <BottomNav active={activeTab} onNavigate={setActiveTab} role={role!} />
    </div>
  );
};

export default Index;
