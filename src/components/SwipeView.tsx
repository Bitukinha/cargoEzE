import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { X, Heart } from "lucide-react";
import SwipeCard, { CargoData } from "./SwipeCard";
import { toast } from "sonner";

const SAMPLE_CARGOS: CargoData[] = [
  { id: 1, origin: "São Paulo, SP", destination: "Curitiba, PR", value: "R$ 3.200", type: "Granel", weight: "28t", distance: "408 km", urgency: "urgente" },
  { id: 2, origin: "Campinas, SP", destination: "Belo Horizonte, MG", value: "R$ 4.500", type: "Carga Seca", weight: "18t", distance: "590 km" },
  { id: 3, origin: "Ribeirão Preto, SP", destination: "Goiânia, GO", value: "R$ 5.800", type: "Refrigerada", weight: "22t", distance: "680 km" },
  { id: 4, origin: "Porto Alegre, RS", destination: "Florianópolis, SC", value: "R$ 2.100", type: "Container", weight: "15t", distance: "476 km", urgency: "urgente" },
  { id: 5, origin: "Recife, PE", destination: "Salvador, BA", value: "R$ 3.900", type: "Granel", weight: "30t", distance: "839 km" },
  { id: 6, origin: "Manaus, AM", destination: "Belém, PA", value: "R$ 8.500", type: "Carga Geral", weight: "25t", distance: "1.650 km" },
];

const SwipeView = () => {
  const [cargos, setCargos] = useState(SAMPLE_CARGOS);
  const [matches, setMatches] = useState<CargoData[]>([]);

  const handleSwipe = useCallback((direction: "left" | "right") => {
    setCargos((prev) => {
      const swiped = prev[prev.length - 1];
      if (direction === "right" && swiped) {
        setMatches((m) => [...m, swiped]);
        toast.success("🔥 Interesse registrado!", {
          description: `${swiped.origin} → ${swiped.destination}`,
        });
      }
      return prev.slice(0, -1);
    });
  }, []);

  return (
    <div className="flex flex-col items-center pt-6 pb-24 px-4">
      <h2 className="text-3xl font-display text-gradient mb-6">CARGAS DISPONÍVEIS</h2>

      <div className="relative w-full max-w-sm h-[480px]">
        <AnimatePresence>
          {cargos.length > 0 ? (
            cargos.map((cargo, i) => (
              <SwipeCard
                key={cargo.id}
                cargo={cargo}
                onSwipe={handleSwipe}
                isTop={i === cargos.length - 1}
              />
            ))
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-lg">Sem mais cargas por agora</p>
              <p className="text-muted-foreground text-sm mt-1">Volte depois para novas oportunidades</p>
              <button
                onClick={() => setCargos(SAMPLE_CARGOS)}
                className="mt-6 bg-gradient-primary text-primary-foreground font-display text-lg px-6 py-2 rounded-xl"
              >
                RECARREGAR
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      {cargos.length > 0 && (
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

export default SwipeView;
