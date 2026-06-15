import { useEffect, useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { X, Heart, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { store, Freight } from "@/lib/store";
import { toast } from "sonner";
import FreightSwipeCard, { FreightCardData } from "./FreightSwipeCard";

const DriverSwipeView = () => {
  const { user } = useAuth();
  const [freights, setFreights] = useState<FreightCardData[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    if (!user) return;
    setLoading(true);
    const swipedIds = new Set(store.swipes.byUser(user.id).map(s => s.freight_id));
    const available = store.freights.list()
      .filter(f => f.status === "open" && f.transportadora_id !== user.id && !swipedIds.has(f.id))
      .reverse() as FreightCardData[];
    setFreights(available);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  // auto-reload when transportadora posts a new freight (cross-tab storage event)
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === "cargoo_freights") load();
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [load]);

  const handleSwipe = useCallback((direction: "left" | "right") => {
    if (!user) return;
    const freight = freights[freights.length - 1] as Freight;
    if (!freight) return;
    setFreights(prev => prev.slice(0, -1));

    store.swipes.add({ user_id: user.id, freight_id: freight.id, direction });

    if (direction === "right") {
      const alreadyMatch = store.matches.exists(freight.id, user.id);
      if (!alreadyMatch) {
        store.matches.add({
          freight_id: freight.id,
          driver_id: user.id,
          driver_name: user.name,
          transportadora_id: freight.transportadora_id,
          transportadora_name: freight.transportadora_name,
        });
        toast.success("🔥 MATCH! Abra o chat para negociar.", { description: `${freight.origin} → ${freight.destination}` });
      }
    }
  }, [user, freights]);

  return (
    <div className="flex flex-col items-center pt-6 pb-24 px-4">
      <h2 className="text-3xl font-display text-gradient mb-6">CARGAS DISPONÍVEIS</h2>
      <div className="relative w-full max-w-sm h-[420px] sm:h-[480px]">
        <AnimatePresence>
          {!loading && freights.length > 0 ? (
            freights.map((f, i) => (
              <FreightSwipeCard key={f.id} freight={f} onSwipe={handleSwipe} isTop={i === freights.length - 1} />
            ))
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-lg">{loading ? "Carregando..." : "Sem cargas no momento"}</p>
              {!loading && <p className="text-muted-foreground text-sm mt-1">Volte depois para novas oportunidades</p>}
              <button onClick={load} className="mt-6 bg-gradient-primary text-primary-foreground font-display text-lg px-6 py-2 rounded-xl flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> ATUALIZAR
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>
      {freights.length > 0 && (
        <div className="flex gap-6 mt-6">
          <button onClick={() => handleSwipe("left")} className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center border border-border">
            <X className="w-7 h-7 text-muted-foreground" />
          </button>
          <button onClick={() => handleSwipe("right")} className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center shadow-glow hover:scale-110 transition-transform">
            <Heart className="w-7 h-7 text-primary-foreground" />
          </button>
        </div>
      )}
    </div>
  );
};

export default DriverSwipeView;
