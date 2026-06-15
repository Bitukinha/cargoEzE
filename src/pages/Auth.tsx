import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Truck, Building2, ArrowLeft } from "lucide-react";
import { useAuth, AppRole } from "@/hooks/useAuth";
import { toast } from "sonner";
import ThemeToggle from "@/components/ThemeToggle";

const logoUrl = "/cargoo-logo.png";

const Auth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, loading, signIn } = useAuth();
  const [role, setRole] = useState<AppRole>((params.get("role") as AppRole) ?? "motorista");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate("/", { replace: true });
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error("Informe seu nome"); return; }
    setBusy(true);
    signIn(name.trim(), role, email.trim() || undefined);
    toast.success("Bem-vindo ao CargoO!");
    navigate("/", { replace: true });
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <button onClick={() => navigate("/")} className="absolute top-4 left-4 text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      <img src={logoUrl} alt="CARGOO" className="h-20 w-auto mb-6 mix-blend-multiply" />

      <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-card">
        <h2 className="text-2xl font-display text-gradient text-center mb-6">CRIAR CONTA</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("motorista")}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-colors ${
                role === "motorista" ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              <Truck className="w-5 h-5" />
              <span className="text-sm font-display">MOTORISTA</span>
            </button>
            <button
              type="button"
              onClick={() => setRole("transportadora")}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-colors ${
                role === "transportadora" ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              <Building2 className="w-5 h-5" />
              <span className="text-sm font-display">TRANSPORTADORA</span>
            </button>
          </div>

          <input
            required
            placeholder={role === "motorista" ? "Seu nome completo" : "Nome da empresa"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />
          <input
            type="email"
            placeholder="E-mail (opcional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-gradient-primary text-primary-foreground font-display text-xl py-3 rounded-xl shadow-glow disabled:opacity-50"
          >
            ENTRAR NO APP
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
