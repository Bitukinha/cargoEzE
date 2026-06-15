import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { MapPin, DollarSign, Truck, ArrowRight } from "lucide-react";

export interface CargoData {
  id: number;
  origin: string;
  destination: string;
  value: string;
  type: string;
  weight: string;
  distance: string;
  urgency?: "normal" | "urgente";
}

interface SwipeCardProps {
  cargo: CargoData;
  onSwipe: (direction: "left" | "right") => void;
  isTop: boolean;
}

const SwipeCard = ({ cargo, onSwipe, isTop }: SwipeCardProps) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacityLeft = useTransform(x, [-150, 0], [1, 0]);
  const opacityRight = useTransform(x, [0, 150], [0, 1]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) {
      onSwipe("right");
    } else if (info.offset.x < -100) {
      onSwipe("left");
    }
  };

  return (
    <motion.div
      className="absolute w-full cursor-grab active:cursor-grabbing"
      style={{ x, rotate }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      exit={{ x: 300, opacity: 0, transition: { duration: 0.3 } }}
      whileDrag={{ scale: 1.02 }}
    >
      <div className="bg-card rounded-2xl overflow-hidden shadow-card border border-border relative">
        {/* Overlay indicators */}
        <motion.div
          className="absolute top-6 left-6 z-10 bg-primary/90 rounded-xl px-4 py-2 font-display text-2xl text-primary-foreground"
          style={{ opacity: opacityRight }}
        >
          INTERESSE ✓
        </motion.div>
        <motion.div
          className="absolute top-6 right-6 z-10 bg-muted rounded-xl px-4 py-2 font-display text-2xl text-muted-foreground"
          style={{ opacity: opacityLeft }}
        >
          PASSO ✗
        </motion.div>

        {/* Card content */}
        <div className="p-6 space-y-5">
          {/* Urgency badge */}
          {cargo.urgency === "urgente" && (
            <span className="inline-block bg-gradient-primary text-primary-foreground font-body text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full animate-pulse-glow">
              🔥 Frete Urgente
            </span>
          )}

          {/* Route */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-foreground font-semibold text-lg">{cargo.origin}</span>
            </div>
            <div className="ml-1.5 border-l-2 border-primary/30 h-6" />
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full border-2 border-primary bg-transparent" />
              <span className="text-foreground font-semibold text-lg">{cargo.destination}</span>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <DollarSign className="w-3 h-3" /> Valor
              </div>
              <p className="text-foreground font-bold text-lg">{cargo.value}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <Truck className="w-3 h-3" /> Tipo
              </div>
              <p className="text-foreground font-bold text-lg">{cargo.type}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <MapPin className="w-3 h-3" /> Distância
              </div>
              <p className="text-foreground font-bold text-lg">{cargo.distance}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <ArrowRight className="w-3 h-3" /> Peso
              </div>
              <p className="text-foreground font-bold text-lg">{cargo.weight}</p>
            </div>
          </div>
        </div>

        {/* Bottom hint */}
        <div className="border-t border-border px-6 py-3 flex justify-between text-muted-foreground text-sm">
          <span>← Passar</span>
          <span>Interesse →</span>
        </div>
      </div>
    </motion.div>
  );
};

export default SwipeCard;
