import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { store, Match, Message } from "@/lib/store";
import { MessageCircle, Send, ArrowLeft, Truck } from "lucide-react";

const ChatView = () => {
  const { user, role } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [active, setActive] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    setMatches(store.matches.forUser(user.id));
  }, [user]);

  const openChat = (m: Match) => {
    setActive(m);
    setMessages(store.messages.forMatch(m.id));
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !user || !text.trim()) return;
    const msg = store.messages.add({
      match_id: active.id,
      sender_id: user.id,
      sender_name: user.name,
      content: text.trim(),
    });
    setMessages(prev => [...prev, msg]);
    setText("");
  };

  const getOtherName = (m: Match) =>
    role === "motorista" ? m.transportadora_name : m.driver_name;

  const getFreightLabel = (m: Match) => {
    const f = store.freights.list().find(f => f.id === m.freight_id);
    return f ? `${f.origin} → ${f.destination}` : "Frete";
  };

  if (active) {
    return (
      <div className="pt-2 pb-24 px-4 max-w-lg mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <button onClick={() => setActive(null)} className="text-muted-foreground hover:text-foreground"><ArrowLeft /></button>
          <div>
            <h3 className="text-foreground font-display text-lg">{getOtherName(active)}</h3>
            <p className="text-muted-foreground text-xs">{getFreightLabel(active)}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 h-[60vh] overflow-y-auto space-y-2">
          {messages.length === 0 && <p className="text-muted-foreground text-center text-sm py-6">Comece a negociar!</p>}
          {messages.map(m => {
            const mine = m.sender_id === user?.id;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] px-3 py-2 rounded-2xl ${mine ? "bg-gradient-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                  <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={send} className="flex gap-2 mt-3">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Mensagem..."
            className="flex-1 bg-secondary border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary" />
          <button type="submit" className="bg-gradient-primary text-primary-foreground px-4 rounded-xl shadow-glow">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="pt-6 pb-24 px-4 max-w-lg mx-auto">
      <h2 className="text-3xl font-display text-gradient mb-6 text-center">CHATS</h2>
      {matches.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-10 text-center">
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">Faça matches para iniciar conversas</p>
        </div>
      ) : (
        <div className="space-y-2">
          {matches.map(m => (
            <button key={m.id} onClick={() => openChat(m)}
              className="w-full text-left bg-card border border-border hover:border-primary/40 rounded-xl p-4 flex items-center gap-3 transition-colors">
              <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                <Truck className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-display">{getOtherName(m)}</p>
                <p className="text-muted-foreground text-xs truncate">{getFreightLabel(m)}</p>
              </div>
              <span className="text-primary text-xs font-bold">MATCH</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatView;
