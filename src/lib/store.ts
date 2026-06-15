export type AppRole = "motorista" | "transportadora";

export interface LocalUser {
  id: string;
  name: string;
  role: AppRole;
  email?: string;
}

export interface Freight {
  id: string;
  transportadora_id: string;
  transportadora_name: string;
  origin: string;
  destination: string;
  value_cents: number;
  cargo_type: string;
  weight_tons: number;
  truck_type_required: string;
  urgency: string;
  description?: string;
  status: string;
  created_at: string;
}

export interface Truck {
  id: string;
  user_id: string;
  model: string;
  truck_type: string;
  capacity_tons: number;
  plate?: string;
  preferred_route?: string;
}

export interface Swipe {
  id: string;
  user_id: string;
  freight_id: string;
  direction: "left" | "right";
}

export interface Match {
  id: string;
  freight_id: string;
  driver_id: string;
  driver_name: string;
  transportadora_id: string;
  transportadora_name: string;
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  created_at: string;
}

function load<T>(key: string, def: T): T {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? def; } catch { return def; }
}
function save(key: string, val: unknown) {
  localStorage.setItem(key, JSON.stringify(val));
}
export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const K = {
  freights: "cargoo_freights",
  trucks: "cargoo_trucks",
  swipes: "cargoo_swipes",
  matches: "cargoo_matches",
  messages: "cargoo_messages",
};

// Seed mock freights if store is empty
function seedFreights() {
  const existing = load<Freight[]>(K.freights, []);
  if (existing.length) return;
  const mock: Freight[] = [
    { id: uid(), transportadora_id: "mock1", transportadora_name: "Trans Brasil Ltda", origin: "São Paulo, SP", destination: "Rio de Janeiro, RJ", value_cents: 280000, cargo_type: "Carga Seca", weight_tons: 18, truck_type_required: "Carreta", urgency: "normal", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock2", transportadora_name: "Fretes Rápidos ME", origin: "Curitiba, PR", destination: "Florianópolis, SC", value_cents: 120000, cargo_type: "Refrigerada", weight_tons: 8, truck_type_required: "Truck", urgency: "urgente", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock3", transportadora_name: "LogNorte Transportes", origin: "Belo Horizonte, MG", destination: "Brasília, DF", value_cents: 195000, cargo_type: "Granel", weight_tons: 25, truck_type_required: "Bitrem", urgency: "normal", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock4", transportadora_name: "Carga Sul S.A.", origin: "Porto Alegre, RS", destination: "São Paulo, SP", value_cents: 420000, cargo_type: "Container", weight_tons: 22, truck_type_required: "Carreta", urgency: "urgente", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock5", transportadora_name: "Expresso Centro-Oeste", origin: "Goiânia, GO", destination: "Campo Grande, MS", value_cents: 155000, cargo_type: "Carga Geral", weight_tons: 12, truck_type_required: "Toco", urgency: "normal", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock6", transportadora_name: "Nordeste Fretes", origin: "Recife, PE", destination: "Fortaleza, CE", value_cents: 210000, cargo_type: "Frigorificada", weight_tons: 15, truck_type_required: "Truck", urgency: "urgente", status: "open", created_at: new Date().toISOString() },
    { id: uid(), transportadora_id: "mock7", transportadora_name: "Trans Amazônica", origin: "Manaus, AM", destination: "Belém, PA", value_cents: 680000, cargo_type: "Carga Seca", weight_tons: 20, truck_type_required: "Carreta", urgency: "normal", status: "open", created_at: new Date().toISOString() },
  ];
  save(K.freights, mock);
}

seedFreights();

export const store = {
  freights: {
    list: () => load<Freight[]>(K.freights, []),
    add: (f: Omit<Freight, "id" | "created_at">) => {
      const item: Freight = { ...f, id: uid(), created_at: new Date().toISOString() };
      const all = store.freights.list();
      save(K.freights, [item, ...all]);
      return item;
    },
  },

  trucks: {
    byUser: (userId: string) => load<Truck[]>(K.trucks, []).find(t => t.user_id === userId) ?? null,
    save: (truck: Omit<Truck, "id"> & { id?: string }) => {
      const all = load<Truck[]>(K.trucks, []).filter(t => t.user_id !== truck.user_id);
      const item: Truck = { ...truck, id: truck.id ?? uid() };
      save(K.trucks, [...all, item]);
      return item;
    },
  },

  swipes: {
    list: () => load<Swipe[]>(K.swipes, []),
    byUser: (userId: string) => load<Swipe[]>(K.swipes, []).filter(s => s.user_id === userId),
    add: (s: Omit<Swipe, "id">) => {
      const item: Swipe = { ...s, id: uid() };
      save(K.swipes, [...store.swipes.list(), item]);
      return item;
    },
    hasSwipedRight: (userId: string, freightId: string) =>
      load<Swipe[]>(K.swipes, []).some(s => s.user_id === userId && s.freight_id === freightId && s.direction === "right"),
  },

  matches: {
    list: () => load<Match[]>(K.matches, []),
    forUser: (userId: string) => load<Match[]>(K.matches, []).filter(m => m.driver_id === userId || m.transportadora_id === userId),
    add: (m: Omit<Match, "id" | "created_at">) => {
      const item: Match = { ...m, id: uid(), created_at: new Date().toISOString() };
      save(K.matches, [...store.matches.list(), item]);
      return item;
    },
    exists: (freightId: string, driverId: string) =>
      load<Match[]>(K.matches, []).some(m => m.freight_id === freightId && m.driver_id === driverId),
  },

  messages: {
    forMatch: (matchId: string) => load<Message[]>(K.messages, []).filter(m => m.match_id === matchId),
    add: (m: Omit<Message, "id" | "created_at">) => {
      const item: Message = { ...m, id: uid(), created_at: new Date().toISOString() };
      save(K.messages, [...load<Message[]>(K.messages, []), item]);
      return item;
    },
  },
};
