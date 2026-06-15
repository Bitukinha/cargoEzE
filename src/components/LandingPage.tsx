import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Star } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import ThemeToggle from "@/components/ThemeToggle";
const logoUrl = "/cargoo-logo.png";

export type UserRole = "motorista" | "transportadora";

interface LandingPageProps {
  onStart: (role?: UserRole) => void;
}

const LandingPage = ({ onStart }: LandingPageProps) => {
  const features = [
    { icon: Zap, title: "SWIPE RÁPIDO", desc: "Encontre cargas ou motoristas com um arraste" },
    { icon: Shield, title: "SEGURANÇA", desc: "Verificação de documentos e reputação" },
    { icon: Star, title: "REPUTAÇÃO", desc: "Sistema de avaliação para confiança total" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src={heroBg}
          alt="Frota de caminhões em rodovia"
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/70 to-white" />

        <div className="relative z-10 text-center px-4 sm:px-6 w-full max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <img
              src={logoUrl}
              alt="CARGOO — Conecta. Transporta. Entrega resultados."
              className="mx-auto w-[70vw] max-w-sm sm:max-w-md md:max-w-xl mix-blend-multiply"
              width={1200}
              height={900}
            />
            <p className="mt-4 text-base sm:text-xl md:text-2xl text-foreground/80 font-medium px-2">
              Conexão de Autônomos para Rede de Gerenciamento e Oferta de Oportunidades
            </p>
            <p className="text-muted-foreground mb-8 mt-2 text-xs sm:text-sm uppercase tracking-wider">
              App em fase de testes
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center px-2">
              <motion.button
                onClick={() => onStart("motorista")}
                className="bg-gradient-primary text-primary-foreground font-display text-xl sm:text-2xl px-6 sm:px-8 py-3 sm:py-4 rounded-2xl shadow-glow w-full sm:w-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                SOU MOTORISTA
                <ArrowRight className="inline ml-2 w-5 h-5 sm:w-6 sm:h-6" />
              </motion.button>
              <motion.button
                onClick={() => onStart("transportadora")}
                className="bg-foreground text-background font-display text-xl sm:text-2xl px-6 sm:px-8 py-3 sm:py-4 rounded-2xl border-2 border-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors w-full sm:w-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                SOU TRANSPORTADORA
                <ArrowRight className="inline ml-2 w-5 h-5 sm:w-6 sm:h-6" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-secondary/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-display text-center mb-4">
            <span className="text-gradient-graphite">COMO</span>{" "}
            <span className="text-gradient">FUNCIONA</span>
          </h2>
          <div className="h-1 w-24 bg-accent mx-auto mb-8 sm:mb-16 rounded-full" />
          <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className="bg-card border border-border rounded-2xl p-6 text-center shadow-card hover:border-primary/40 hover:-translate-y-1 transition-all"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <div className="w-14 h-14 bg-gradient-primary rounded-xl flex items-center justify-center mx-auto mb-4 shadow-glow">
                  <f.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-2xl font-display text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center">
        <div className="max-w-lg mx-auto bg-card border border-border rounded-2xl p-10 shadow-card">
          <h2 className="text-4xl font-display mb-2">
            <span className="text-gradient-graphite">PRONTO PRA</span>{" "}
            <span className="text-gradient">RODAR?</span>
          </h2>
          <p className="text-muted-foreground mb-8">Cadastre-se e comece a fazer matches agora.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <motion.button
              onClick={() => onStart("motorista")}
              className="bg-gradient-primary text-primary-foreground font-display text-xl px-8 py-3 rounded-xl shadow-glow"
              whileTap={{ scale: 0.97 }}
            >
              SOU MOTORISTA
            </motion.button>
            <motion.button
              onClick={() => onStart("transportadora")}
              className="bg-foreground text-background font-display text-xl px-8 py-3 rounded-xl hover:bg-accent hover:text-accent-foreground transition-colors"
              whileTap={{ scale: 0.97 }}
            >
              SOU TRANSPORTADORA
            </motion.button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
