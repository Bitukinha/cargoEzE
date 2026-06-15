import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { store, Truck } from "@/lib/store";
import { toast } from "sonner";
import { X } from "lucide-react";

const TRUCK_TYPES = ["Carreta", "Bitrem", "Truck", "Toco", "VUC", "3/4", "Cavalo Mecânico"];

const TruckDialog = ({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) => {
  const { user } = useAuth();
  const [form, setForm] = useState({ model: "", truck_type: TRUCK_TYPES[0], capacity_tons: "", plate: "", preferred_route: "" });

  useEffect(() => {
    if (!user) return;
    const saved = store.trucks.byUser(user.id);
    if (saved) {
      setForm({
        model: saved.model,
        truck_type: saved.truck_type,
        capacity_tons: String(saved.capacity_tons),
        plate: saved.plate ?? "",
        preferred_route: saved.preferred_route ?? "",
      });
    }
  }, [user]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    store.trucks.save({
      user_id: user.id,
      model: form.model,
      truck_type: form.truck_type,
      capacity_tons: parseFloat(form.capacity_tons),
      plate: form.plate || undefined,
      preferred_route: form.preferred_route || undefined,
    });
    toast.success("Caminhão salvo!");
    onSaved?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-card border border-border w-full max-w-lg rounded-t-2xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-display text-gradient">MEU CAMINHÃO</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X /></button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input required placeholder="Modelo (ex: Scania R450)" value={form.model}
            onChange={e => setForm({ ...form, model: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <select value={form.truck_type} onChange={e => setForm({ ...form, truck_type: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground">
            {TRUCK_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <input required type="number" step="0.1" placeholder="Capacidade (toneladas)" value={form.capacity_tons}
            onChange={e => setForm({ ...form, capacity_tons: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <input placeholder="Placa (opcional)" value={form.plate}
            onChange={e => setForm({ ...form, plate: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <input placeholder="Rota preferida (ex: SP → MG)" value={form.preferred_route}
            onChange={e => setForm({ ...form, preferred_route: e.target.value })}
            className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <button type="submit"
            className="w-full bg-gradient-primary text-primary-foreground font-display text-xl py-3 rounded-xl shadow-glow">
            SALVAR
          </button>
        </form>
      </div>
    </div>
  );
};

export default TruckDialog;
