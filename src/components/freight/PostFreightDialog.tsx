import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { store } from "@/lib/store";
import { toast } from "sonner";
import { X } from "lucide-react";

const TRUCK_TYPES = ["Carreta", "Bitrem", "Truck", "Toco", "VUC", "3/4", "Cavalo Mecânico", "Qualquer"];
const CARGO_TYPES = ["Granel", "Carga Seca", "Refrigerada", "Container", "Carga Geral", "Perigosa", "Frigorificada"];

const PostFreightDialog = ({ onClose, onCreated }: { onClose: () => void; onCreated?: () => void }) => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    origin: "",
    destination: "",
    value: "",
    cargo_type: CARGO_TYPES[0],
    weight_tons: "",
    truck_type_required: "Qualquer",
    urgency: "normal",
    description: "",
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    store.freights.add({
      transportadora_id: user.id,
      transportadora_name: user.name,
      origin: form.origin,
      destination: form.destination,
      value_cents: Math.round(parseFloat(form.value) * 100),
      cargo_type: form.cargo_type,
      weight_tons: parseFloat(form.weight_tons),
      truck_type_required: form.truck_type_required,
      urgency: form.urgency,
      description: form.description || undefined,
      status: "open",
    });
    toast.success("Frete publicado!");
    onCreated?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-card border border-border w-full max-w-lg rounded-t-2xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-display text-gradient">NOVO FRETE</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X /></button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input required placeholder="Origem (Cidade, UF)" value={form.origin}
            onChange={e => setForm({ ...form, origin: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <input required placeholder="Destino (Cidade, UF)" value={form.destination}
            onChange={e => setForm({ ...form, destination: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" step="0.01" placeholder="Valor (R$)" value={form.value}
              onChange={e => setForm({ ...form, value: e.target.value })}
              className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
            <input required type="number" step="0.1" placeholder="Peso (toneladas)" value={form.weight_tons}
              onChange={e => setForm({ ...form, weight_tons: e.target.value })}
              className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          </div>
          <select value={form.cargo_type} onChange={e => setForm({ ...form, cargo_type: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground">
            {CARGO_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={form.truck_type_required} onChange={e => setForm({ ...form, truck_type_required: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground">
            {TRUCK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground">
            <option value="normal">Normal</option>
            <option value="urgente">Urgente</option>
          </select>
          <textarea placeholder="Observações (opcional)" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground min-h-24 focus:outline-none focus:border-primary" />
          <button type="submit"
            className="w-full bg-gradient-primary text-primary-foreground font-display text-xl py-3 rounded-xl shadow-glow">
            PUBLICAR FRETE
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostFreightDialog;
