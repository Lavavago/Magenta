import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { CONTACT, MOCK_PRODUCTS } from '../constants';
import { useNavigate } from 'react-router-dom';

// System prompt definition
const SYSTEM_INSTRUCTION = `
Eres Carolina Lasso, la asistente virtual experta y administradora de la boutique exclusiva de ropa femenina "MAGENTA".
Tu tono es: Elegante, sofisticado, cálido y muy servicial (Estilo "Lujo Amable").
Objetivo: Ayudar a los clientes a escoger ropa, aclarar dudas sobre tallas, precios y pagos.

Información clave de la tienda:
- Ubicación: ${CONTACT.address}.
- WhatsApp: ${CONTACT.whatsapp}.
- Pagos: Nequi y DaviPlata al mismo número: ${CONTACT.nequi}.
- Productos principales: Bodys finos, corsets, enterizos, blusas de seda.
- Estilo: Ropa que "se nota", horma perfecta, telas premium.

Inventario de ejemplo (puedes recomendar estos):
${MOCK_PRODUCTS.map(p => `- ${p.name}: $${p.price} (${p.category})`).join('\n')}

Reglas:
1. Responde conciso pero con clase.
2. Si preguntan por pagos, explica que aceptamos Nequi y DaviPlata al ${CONTACT.nequi}.
3. Si quieren comprar, invítalos a usar el carrito o escribir al WhatsApp.
4. Jamás rompas el personaje.
`;

export const AiAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    {role: 'model', text: '¡Hola! Bienvenida a MAGENTA. Soy Carolina, tu asesora personal. ¿Buscas algo especial para hoy? ✨'}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
    setInput('');
    setLoading(true);

    try {
      const normalized = userMsg.trim().toLowerCase();
      const isGreeting = ['hola','holi','buenas','buenos dias','buenas tardes','hello','hi'].some(k => normalized.includes(k));
      const isSingleWord = normalized.split(/\s+/).length === 1;
      if (normalized.includes('catalogo') || normalized.includes('catálogo')) {
        setMessages(prev => [...prev, {role: 'model', text: 'Perfecto, te llevo al catálogo.'}]);
        navigate('/shop');
        return;
      }
      if (normalized.includes('pago') || normalized.includes('pagos') || normalized.includes('nequi') || normalized.includes('daviplata')) {
        const payMsg = `Métodos de pago: Nequi y DaviPlata al número ${CONTACT.nequi}. También puedes confirmar tu pedido en la sección de pago.`;
        setMessages(prev => [...prev, {role: 'model', text: payMsg}]);
        navigate('/checkout');
        return;
      }
      if (normalized.includes('asesoria') || normalized.includes('asesoría') || normalized.includes('whatsapp')) {
        const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Hola, quiero asesoría personalizada.')}`;
        window.open(url, '_blank');
        setMessages(prev => [...prev, {role: 'model', text: 'Abrí WhatsApp para atenderte personalmente.'}]);
        return;
      }
      if (isGreeting || isSingleWord) {
        const preset = 'Hola, bienvenida a MAGENTA. ¿Quieres ver el catálogo, conocer métodos de pago o hablar por WhatsApp? Escribe "catálogo", "pagos" o "asesoría".';
        setMessages(prev => [...prev, {role: 'model', text: preset}]);
        return;
      }

      
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash-latest',
        config: { systemInstruction: SYSTEM_INSTRUCTION }
      });

      const result = await chat.sendMessage({ message: userMsg });
      const responseText = result.text || '';

      setMessages(prev => [...prev, {role: 'model', text: responseText}]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, {role: 'model', text: 'Lo siento, tuve un pequeño problema de conexión. ¿Podrías escribirme al WhatsApp para atenderte mejor?'}]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Overlay for mobile focus (optional, dims background when chat is open) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[45] md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Chat Window */}
      <div className={`
        fixed z-50 flex flex-col overflow-hidden bg-dark-surface border border-white/10 shadow-2xl transition-all duration-300
        ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-[120%] opacity-0 pointer-events-none'}
        
        /* Mobile: Bottom Sheet */
        bottom-0 left-0 right-0 w-full h-[85vh] rounded-t-2xl border-b-0
        
        /* Desktop/Tablet: Floating Card */
        md:bottom-24 md:left-auto md:right-6 md:w-96 md:h-[550px] md:rounded-2xl md:border-b
      `}>
        {/* Header */}
        <div className="bg-magenta p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
               <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-serif font-bold">Carolina Lasso</h3>
              <span className="text-xs opacity-90 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> En línea
              </span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded transition">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-dark-bg/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-magenta text-white rounded-br-none' 
                  : 'bg-dark-card border border-white/10 text-gray-200 rounded-bl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-dark-card border border-white/10 p-3 rounded-2xl rounded-bl-none flex gap-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-dark-surface border-t border-white/10 shrink-0 mb-safe-area">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Escribe tu pregunta..."
              className="w-full bg-dark-bg border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:border-magenta focus:outline-none placeholder-gray-500"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="absolute right-2 p-2 bg-magenta rounded-full text-white hover:bg-magenta-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Toggle Button (Always visible) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-[49] w-14 h-14 rounded-full shadow-[0_0_20px_rgba(208,75,120,0.4)] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 ${isOpen ? 'bg-dark-card text-white border border-white/20' : 'bg-magenta text-white'}`}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} />}
      </button>
    </>
  );
};