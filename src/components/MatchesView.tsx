import { Heart, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const SAMPLE_MATCHES = [
  { id: 1, route: "São Paulo → Curitiba", value: "R$ 3.200", type: "Granel", time: "Há 5 min" },
  { id: 2, route: "Campinas → BH", value: "R$ 4.500", type: "Carga Seca", time: "Há 20 min" },
  { id: 3, route: "Porto Alegre → Floripa", value: "R$ 2.100", type: "Container", time: "Há 1h" },
];

const MatchesView = () => (
  <div className="pt-6 pb-24 px-4 max-w-lg mx-auto">
    <h2 className="text-3xl font-display text-gradient mb-6 text-center">SEUS MATCHES</h2>

    <div className="space-y-3">
      {SAMPLE_MATCHES.map((match, i) => (
        <motion.div
          key={match.id}
          className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary/30 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-foreground font-semibold">{match.route}</p>
              <p className="text-muted-foreground text-sm">{match.value} · {match.type}</p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end gap-1">
            <span className="text-muted-foreground text-xs">{match.time}</span>
            <button className="bg-secondary hover:bg-primary/20 text-foreground p-2 rounded-lg transition-colors">
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      ))}
    </div>

    {SAMPLE_MATCHES.length === 0 && (
      <div className="text-center py-20">
        <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Nenhum match ainda. Continue swipando!</p>
      </div>
    )}
  </div>
);

export default MatchesView;
