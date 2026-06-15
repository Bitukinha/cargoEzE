import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { MapPin, Star, Truck, Shield } from "lucide-react";

export interface DriverData {
  id: number;
  name: string;
  truck: string;
  rating: number;
  trips: number;
  location: string;
  routes: string;
  verified: boolean;
  experience: string;
}

interface SwipeDriverCardProps {
  driver: DriverData;
  onSwipe: (direction: "left" | "right") => void;
  isTop: boolean;
}

const SwipeDriverCard = ({ driver, onSwipe, isTop }: SwipeDriverCardProps) => {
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
          {/* Driver header */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center">
              <Truck className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-foreground font-display text-2xl">{driver.name}</h3>
                {driver.verified && (
                  <Shield className="w-5 h-5 text-primary" />
                )}
              </div>
              <p className="text-muted-foreground text-sm">{driver.truck}</p>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${i < Math.floor(driver.rating) ? "text-primary fill-primary" : "text-muted-foreground"}`}
              />
            ))}
            <span className="text-foreground font-bold ml-1">{driver.rating}</span>
            <span className="text-muted-foreground text-sm">({driver.trips} fretes)</span>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <MapPin className="w-3 h-3" /> Localização
              </div>
              <p className="text-foreground font-bold text-lg">{driver.location}</p>
            </div>
            <div className="bg-secondary rounded-xl p-3 space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                <Truck className="w-3 h-3" /> Experiência
              </div>
              <p className="text-foreground font-bold text-lg">{driver.experience}</p>
            </div>
          </div>

          {/* Routes */}
          <div className="bg-secondary rounded-xl p-3 space-y-1">
            <div className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Rotas preferidas
            </div>
            <p className="text-foreground font-semibold">{driver.routes}</p>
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

export default SwipeDriverCard;
