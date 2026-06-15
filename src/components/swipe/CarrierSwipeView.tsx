import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { X, Heart, RefreshCw, Plus, User, Truck, Star, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { store, Match } from "@/lib/store";
import { toast } from "sonner";
import PostFreightDialog from "../freight/PostFreightDialog";

interface DriverCandidate {
  driver_id: string;
  driver_name: string;
  match_id: string;
}

interface FreightItem {
  id: string;
  origin: string;
  destination: string;
  value_cents: number;
  cargo_type: string;
  status: string;
}

const DriverCard = ({ driver, onAction, isTop, freightLabel }: {
  driver: DriverCandidate;
  onAction: (d: "left" | "right") => void;
  isTop: boolean;
  freightLabel: string;
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opR = useTransform(x, [0, 150], [0, 1]);
  const opL = useTransform(x, [-150, 0], [1, 0]);
  const onEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) onAction("right");
    else if (info.offset.x < -100) onAction("left");
  };
  return (
    <motion.div className="absolute w-full cursor-grab active:cursor-grabbing" style={{ x, rotate }}
      drag={isTop ? "x" : false} dragConstraints={{ left: 0, right: 0 }} onDragEnd={onEnd}
      exit={{ x: 300, opacity: 0, transition: { duration: 0.3 } }} whileDrag={{ scale: 1.02 }}>
      <div className="bg-card rounded-2xl shadow-card border border-border relative overflow-hidden">
        <motion.div className="absolute top-6 left-6 z-10 bg-primary/90 rounded-xl px-4 py-2 font-display text-2xl text-primary-foreground" style={{ opacity: opR }}>MATCH ✓</motion.div>
        <motion.div className="absolute top-6 right-6 z-10 bg-muted rounded-xl px-4 py-2 font-display text-2xl text-muted-foreground" style={{ opacity: opL }}>PASSO ✗</motion.div>
        <div className="p-6 space-y-4">
          <span className="text-xs text-muted-foreground uppercase">Para frete: {freightLabel}</span>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-foreground font-display text-xl">{driver.driver_name}</h3>
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <Star className="w-3 h-3 text-primary fill-primary" /> Motorista Verificado
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="bg-secondary rounded-xl p-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" />
              <p className="text-muted-foreground text-sm">Clique em Match para iniciar negociação</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <p className="text-foreground text-sm">Interessado no seu frete</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CarrierSwipeView = () => {
  const { user } = useAuth();
  const [freights, setFreights] = useState<FreightItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingMatches, setPendingMatches] = useState<DriverCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPost, setShowPost] = useState(false);

  const loadFreights = useCallback(() => {
    if (!user) return;
    const all = store.freights.list().filter(f => f.transportadora_id === user.id);
    setFreights(all);
    if (all.length && !selectedId) setSelectedId(all[0].id);
    if (!all.length) setLoading(false);
  }, [user, selectedId]);

  const loadMatches = useCallback((freightId: string) => {
    setLoading(true);
    const matches = store.matches.list().filter(m => m.freight_id === freightId);
    const candidates: DriverCandidate[] = matches.map(m => ({
      driver_id: m.driver_id,
      driver_name: m.driver_name,
      match_id: m.id,
    }));
    setPendingMatches(candidates.reverse());
    setLoading(false);
  }, []);

  useEffect(() => { loadFreights(); }, [loadFreights]);
  useEffect(() => { if (selectedId) loadMatches(selectedId); }, [selectedId, loadMatches]);

  const handleAction = (direction: "left" | "right") => {
    const driver = pendingMatches[pendingMatches.length - 1];
    if (!driver) return;
    setPendingMatches(prev => prev.slice(0, -1));
    if (direction === "right") {
      toast.success(`🔥 MATCH confirmado com ${driver.driver_name}! Acesse o chat.`);
    }
  };

  const selectedFreight = freights.find(f => f.id === selectedId);
  const freightLabel = selectedFreight ? `${selectedFreight.origin} → ${selectedFreight.destination}` : "";

  return (
    <div className="flex flex-col items-center pt-6 pb-24 px-4">
      <h2 className="text-3xl font-display text-gradient mb-4">MEUS FRETES</h2>

      <div className="w-full max-w-sm mb-4">
        <button onClick={() => setShowPost(true)} className="w-full bg-gradient-primary text-primary-foreground font-display py-3 rounded-xl shadow-glow flex items-center justify-center gap-2 mb-3">
          <Plus className="w-5 h-5" /> PUBLICAR NOVO FRETE
        </button>
        {freights.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {freights.map(f => (
              <button key={f.id} onClick={() => setSelectedId(f.id)}
                className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs border ${selectedId === f.id ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground"}`}>
                {f.origin.split(",")[0]} → {f.destination.split(",")[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      {!freights.length && (
        <div className="text-center text-muted-foreground mt-8">
          <p>Você ainda não publicou fretes.</p>
          <p className="text-sm">Clique acima para publicar seu primeiro frete.</p>
        </div>
      )}

      {selectedFreight && (
        <>
          <p className="text-muted-foreground text-sm mb-2">Motoristas interessados em <span className="text-foreground">{freightLabel}</span></p>
          <div className="relative w-full max-w-sm h-[360px] sm:h-[420px]">
            <AnimatePresence>
              {!loading && pendingMatches.length > 0 ? (
                pendingMatches.map((d, i) => (
                  <DriverCard key={d.driver_id} driver={d} onAction={handleAction} isTop={i === pendingMatches.length - 1} freightLabel={freightLabel} />
                ))
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4">
                    <User className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">{loading ? "Carregando..." : "Nenhum motorista interessado ainda"}</p>
                  <button onClick={() => selectedId && loadMatches(selectedId)} className="mt-6 bg-secondary text-foreground px-4 py-2 rounded-xl flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" /> Atualizar
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
          {pendingMatches.length > 0 && (
            <div className="flex gap-6 mt-6">
              <button onClick={() => handleAction("left")} className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center border border-border">
                <X className="w-7 h-7 text-muted-foreground" />
              </button>
              <button onClick={() => handleAction("right")} className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center shadow-glow">
                <Heart className="w-7 h-7 text-primary-foreground" />
              </button>
            </div>
          )}
        </>
      )}

      {showPost && <PostFreightDialog onClose={() => setShowPost(false)} onCreated={() => { loadFreights(); setShowPost(false); }} />}
    </div>
  );
};

export default CarrierSwipeView;
