import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Smartphone, Copy, CheckCircle, CreditCard, ShieldCheck, MessageCircle, Plus, Minus } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CONTACT } from '../constants';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { cart, isCartOpen, toggleCart, removeFromCart, clearCart, increaseQuantity, decreaseQuantity } = useShop();
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<'nequi' | 'daviplata'>('nequi');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const getItemPrice = (i: typeof cart[number]) => {
    const base = Number(i.price);
    if (
      i.codeDiscountActive &&
      appliedCode &&
      i.discountCode &&
      i.discountCode.trim().toLowerCase() === appliedCode.trim().toLowerCase() &&
      i.codeDiscountPercentage
    ) {
      const pct = Number(i.codeDiscountPercentage);
      return base - (base * pct / 100);
    }
    return base;
  };
  const total = cart.reduce((acc, item) => acc + (getItemPrice(item) * item.quantity), 0);
  const codeMatchesAny = !!appliedCode && cart.some(i => i.codeDiscountActive && i.discountCode && i.discountCode.trim().toLowerCase() === appliedCode!.trim().toLowerCase() && Number(i.codeDiscountPercentage) > 0);
  const savings = (appliedCode && codeMatchesAny) ? cart.reduce((acc, i) => {
    if (i.codeDiscountActive && i.discountCode && i.discountCode.trim().toLowerCase() === appliedCode!.trim().toLowerCase() && Number(i.codeDiscountPercentage) > 0) {
      const base = Number(i.price);
      const pct = Number(i.codeDiscountPercentage);
      return acc + ((base * pct / 100) * i.quantity);
    }
    return acc;
  }, 0) : 0;

  if (!isCartOpen) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build WhatsApp Message
    const itemsList = cart.map(i => `- ${i.name} | ${i.selectedSize} | ${i.selectedColor} (x${i.quantity})`).join('\n');
    const payLabel = selectedPayment === 'nequi' ? 'Nequi' : 'DaviPlata';
    const payNumber = selectedPayment === 'nequi' ? CONTACT.nequi : CONTACT.daviplata;
    const message = `*¡Hola MAGENTA!* 💖\nQuiero confirmar mi pedido:\n\n*Cliente:* ${formData.name}\n*Tel:* ${formData.phone}\n*Dirección:* ${formData.address}, ${formData.city}\n\n*Pedido:*\n${itemsList}\n\n*Total a pagar: $${total.toLocaleString()}*\n*Pago móvil:* ${payLabel} ${payNumber}\n\nNotas: ${formData.notes || 'Ninguna'}\n\nAdjunto comprobante de pago.`;

    const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
    clearCart();
    toggleCart();
    setStep('cart'); // Reset
  };

  const openWhatsappPaymentConfirm = () => {
    const payLabel = selectedPayment === 'nequi' ? 'Nequi' : 'DaviPlata';
    const payNumber = selectedPayment === 'nequi' ? CONTACT.nequi : CONTACT.daviplata;
    const message = `*Comprobante de pago móvil*\n\n*Cliente:* ${formData.name || '-'}\n*Método:* ${payLabel}\n*Número:* ${payNumber}\n*Total:* $${total.toLocaleString()}\n\nAdjunto comprobante. Gracias!`;
    const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={toggleCart}></div>

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-dark-surface border-l border-white/10 shadow-2xl flex flex-col h-full transform transition-transform duration-300 animate-slide-in-right">
        
        {/* Header */}
        <div className="p-6 flex justify-between items-center border-b border-white/5">
          <h2 className="text-2xl font-serif">{step === 'cart' ? 'Tu Bolsa' : 'Generar pago'}</h2>
          <button onClick={toggleCart} className="hover:text-magenta transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {step === 'cart' ? (
            cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-text-muted">
                <p>Tu bolsa está vacía.</p>
                <button onClick={toggleCart} className="mt-4 text-magenta underline">Volver a la tienda</button>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex gap-4 bg-dark-card p-4 rounded-lg border border-white/5">
                    <img src={item.images[0]} alt={item.name} className="w-20 h-24 object-cover rounded" />
                    <div className="flex-1">
                      <h4 className="font-serif text-sm">{item.name}</h4>
                      <p className="text-xs text-text-muted">{item.selectedSize} / {item.selectedColor}</p>
                      <div className="flex justify-between items-end mt-2">
                        <span className="text-magenta font-semibold">${item.price.toLocaleString()}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => decreaseQuantity(item.id, item.selectedSize, item.selectedColor)}
                            className="w-6 h-6 flex items-center justify-center rounded border border-white/10 text-white/70 hover:text-white hover:border-magenta"
                            aria-label="Disminuir"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs text-gray-300 min-w-[20px] text-center">x{item.quantity}</span>
                          <button
                            onClick={() => increaseQuantity(item.id, item.selectedSize, item.selectedColor)}
                            className="w-6 h-6 flex items-center justify-center rounded border border-white/10 text-white/70 hover:text-white hover:border-magenta"
                            aria-label="Aumentar"
                          >
                            <Plus size={14} />
                          </button>
                          <button 
                            onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)} 
                            className="text-text-muted hover:text-red-400 transition-colors"
                            aria-label="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            // Checkout Form
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-6">
              
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-magenta">1. Tus Datos</h3>
                <input required placeholder="Nombre Completo" className="w-full bg-dark-bg border border-white/10 p-3 rounded focus:border-magenta focus:outline-none" onChange={e => setFormData({...formData, name: e.target.value})} />
                <input required placeholder="Teléfono / WhatsApp" type="tel" className="w-full bg-dark-bg border border-white/10 p-3 rounded focus:border-magenta focus:outline-none" onChange={e => setFormData({...formData, phone: e.target.value})} />
                <div className="grid grid-cols-2 gap-4">
                  <input required placeholder="Ciudad" className="bg-dark-bg border border-white/10 p-3 rounded focus:border-magenta focus:outline-none" onChange={e => setFormData({...formData, city: e.target.value})} />
                  <input required placeholder="Dirección" className="bg-dark-bg border border-white/10 p-3 rounded focus:border-magenta focus:outline-none" onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
                <textarea placeholder="Notas adicionales (opcional)" className="w-full bg-dark-bg border border-white/10 p-3 rounded focus:border-magenta focus:outline-none h-20" onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>

              <div className="bg-dark-card p-5 rounded-xl border border-magenta/20">
                <h3 className="font-serif text-lg text-magenta mb-2">2. Métodos de Pago</h3>
                <p className="text-sm text-gray-300 mb-4">Completa tu compra en 1 minuto. Pagos seguros y atención prioritaria.</p>

                <div className="space-y-3">
                  {/* Nequi Option */}
                  <button
                    type="button"
                    onClick={() => setSelectedPayment('nequi')}
                    className={`w-full flex items-center justify-between bg-dark-bg p-3 rounded border transition-colors ${selectedPayment === 'nequi' ? 'border-magenta' : 'border-white/10 hover:border-white/20'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#1A0C2F] flex items-center justify-center text-white font-bold text-xs border border-white/20">NQ</div>
                      <div className="flex flex-col text-left">
                        <span className="text-xs text-text-muted">Nequi</span>
                        <span className="font-mono text-lg tracking-wider">{CONTACT.nequi}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => handleCopy(CONTACT.nequi, 'nequi')} className="text-text-muted hover:text-white transition-colors">
                      {copiedField === 'nequi' ? <CheckCircle className="text-green-400" size={20} /> : <Copy size={20} />}
                    </button>
                  </button>

                  {/* DaviPlata Option */}
                  <button
                    type="button"
                    onClick={() => setSelectedPayment('daviplata')}
                    className={`w-full flex items-center justify-between bg-dark-bg p-3 rounded border transition-colors ${selectedPayment === 'daviplata' ? 'border-magenta' : 'border-white/10 hover:border-white/20'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#ED1C24] flex items-center justify-center text-white font-bold text-xs border border-white/20">DP</div>
                      <div className="flex flex-col text-left">
                        <span className="text-xs text-text-muted">DaviPlata</span>
                        <span className="font-mono text-lg tracking-wider">{CONTACT.daviplata}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => handleCopy(CONTACT.daviplata, 'daviplata')} className="text-text-muted hover:text-white transition-colors">
                      {copiedField === 'daviplata' ? <CheckCircle className="text-green-400" size={20} /> : <Copy size={20} />}
                    </button>
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-text-muted">
                  <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-magenta"/> Pago seguro</div>
                  <div className="flex items-center gap-2"><Smartphone size={14} className="text-magenta"/> Confirmación rápida</div>
                  <div className="flex items-center gap-2"><CreditCard size={14} className="text-magenta"/> Atención prioritaria</div>
                </div>

                <div className="mt-4">
                  <div className="flex gap-2">
                    <input
                      className="flex-1 bg-dark-bg border border-white/10 p-2 rounded text-white text-sm placeholder:text-gray-500"
                      placeholder="Código de descuento"
                      value={discountCode}
                      onChange={e => setDiscountCode(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setAppliedCode(discountCode)}
                      className="px-3 py-2 rounded bg-white text-black text-xs font-semibold"
                    >
                      Aplicar
                    </button>
                  </div>
                  {appliedCode && (
                    <p className={`mt-2 text-xs ${codeMatchesAny ? 'text-magenta' : 'text-red-400'}`}>
                      {codeMatchesAny ? `Descuento de $${Math.round(savings).toLocaleString()} aplicado` : 'Código incorrecto'}
                    </p>
                  )}
                </div>

                <div className="mt-4 bg-dark-bg/60 border border-white/10 rounded p-3 text-xs text-gray-300">
                  <p className="mb-2">¿Cómo pagar?</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Selecciona tu método (Nequi o DaviPlata).</li>
                    <li>Copia el número y realiza la transferencia.</li>
                    <li>Envía el comprobante por WhatsApp para confirmar tu pedido.</li>
                  </ol>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-dark-bg border border-white/10 rounded p-3">
                      <p className="text-[11px] text-text-muted">Número para pagar</p>
                      <p className="font-mono text-sm">{selectedPayment==='nequi'?CONTACT.nequi:CONTACT.daviplata}</p>
                    </div>
                    <div className="bg-dark-bg border border-white/10 rounded p-3">
                      <p className="text-[11px] text-text-muted">WhatsApp de contacto</p>
                      <p className="font-mono text-sm">{CONTACT.phoneDisplay}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={openWhatsappPaymentConfirm}
                    disabled={!formData.name || !formData.phone}
                    className={`w-full flex items-center justify-center gap-2 bg-[#25D366] text-black py-3 font-bold uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-[#25D366]/20 ${(!formData.name || !formData.phone) ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90 hover:shadow-[#25D366]/40'}`}
                  >
                    <MessageCircle className="w-5 h-5" />
                    Enviar comprobante por WhatsApp
                  </button>
                </div>
              </div>

            </form>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-dark-bg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg">Total</span>
              <span className="text-2xl font-serif text-magenta">${total.toLocaleString()}</span>
            </div>
            
            {step === 'cart' ? (
              <button 
                onClick={() => { toggleCart(); navigate('/checkout'); }}
                className="w-full bg-white text-black py-4 font-bold uppercase tracking-widest hover:bg-magenta hover:text-white transition-all duration-300"
              >
                Continuar Compra
              </button>
            ) : (
              <div className="flex gap-4">
                <button 
                    type="button"
                    onClick={() => setStep('cart')}
                    className="flex-1 border border-white/20 py-4 font-bold uppercase tracking-widest hover:bg-white/5 transition-colors"
                >
                    Atrás
                </button>
                <button 
                    type="submit"
                    form="checkout-form"
                    className="flex-[2] bg-gradient-to-r from-magenta-dark to-magenta text-white py-4 font-bold uppercase tracking-widest hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(208,75,120,0.3)]"
                >
                    Confirmar Pedido
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};