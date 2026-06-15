import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { X, Heart, Truck } from "lucide-react";
import SwipeDriverCard, { DriverData } from "./SwipeDriverCard";
import { toast } from "sonner";

const SAMPLE_DRIVERS: DriverData[] = [
  { id: 1, name: "CARLOS SILVA", truck: "Scania R450 · Baú Refrigerado", rating: 4.9, trips: 234, location: "São Paulo, SP", routes: "SP → PR, SP → MG", verified: true, experience: "12 anos" },
  { id: 2, name: "JOSÉ SANTOS", truck: "Volvo FH 540 · Graneleiro", rating: 4.7, trips: 189, location: "Curitiba, PR", routes: "PR → SC, PR → RS", verified: true, experience: "8 anos" },
  { id: 3, name: "MARCOS OLIVEIRA", truck: "Mercedes Actros · Carga Seca", rating: 4.5, trips: 156, location: "Belo Horizonte, MG", routes: "MG → SP, MG → RJ", verified: false, experience: "5 anos" },
  { id: 4, name: "PEDRO COSTA", truck: "DAF XF · Container", rating: 4.8, trips: 312, location: "Porto Alegre, RS", routes: "RS → SC, RS → PR", verified: true, experience: "15 anos" },
  { id: 5, name: "ANTÔNIO LIMA", truck: "Iveco S-Way · Carga Geral", rating: 4.6, trips: 98, location: "Recife, PE", routes: "PE → BA, PE → CE", verified: true, experience: "6 anos" },
];

const SwipeDriversView = () => {
  const [drivers, setDrivers] = useState(SAMPLE_DRIVERS);
  const [matches, setMatches] = useState<DriverData[]>([]);

  const handleSwipe = useCallback((direction: "left" | "right") => {
    setDrivers((prev) => {
      const swiped = prev[prev.length - 1];
      if (direction === "right" && swiped) {
        setMatches((m) => [...m, swiped]);
        toast.success("🔥 Interesse registrado!", {
          description: `Motorista ${swiped.name}`,
        });
      }
      return prev.slice(0, -1);
    });
  }, []);

  return (
    <div className="flex flex-col items-center pt-6 pb-24 px-4">
      <h2 className="text-3xl font-display text-gradient mb-6">MOTORISTAS DISPONÍVEIS</h2>

      <div className="relative w-full max-w-sm h-[480px]">
        <AnimatePresence>
          {drivers.length > 0 ? (
            drivers.map((driver, i) => (
              <SwipeDriverCard
                key={driver.id}
                driver={driver}
                onSwipe={handleSwipe}
                isTop={i === drivers.length - 1}
              />
            ))
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4">
                <Truck className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-lg">Sem mais motoristas por agora</p>
              <p className="text-muted-foreground text-sm mt-1">Volte depois para novos perfis</p>
              <button
                onClick={() => setDrivers(SAMPLE_DRIVERS)}
                className="mt-6 bg-gradient-primary text-primary-foreground font-display text-lg px-6 py-2 rounded-xl"
              >
                RECARREGAR
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      {drivers.length > 0 && (
        <div className="flex gap-6 mt-6">
          <button
            onClick={() => handleSwipe("left")}
            className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center border border-border hover:border-muted-foreground transition-colors"
          >
            <X className="w-7 h-7 text-muted-foreground" />
          </button>
          <button
            onClick={() => handleSwipe("right")}
            className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center shadow-glow hover:scale-110 transition-transform"
          >
            <Heart className="w-7 h-7 text-primary-foreground" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SwipeDriversView;
