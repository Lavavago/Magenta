import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { CONTACT } from '../constants';
import { ChevronLeft, Copy, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { cart, clearCart } = useShop();
  const inputCls = "w-full h-12 bg-[#262626] border border-[#404040] rounded-xl px-4 text-white placeholder:text-[#737373] focus:border-magenta focus:outline-none";
  const selectCls = "w-full h-12 bg-[#262626] border border-[#404040] rounded-xl px-4 text-white focus:border-magenta focus:outline-none";
  const [formData, setFormData] = useState({
    email: '',
    country: 'Colombia',
    name: '',
    lastName: '',
    address: '',
    address2: '',
    city: '',
    department: '',
    postal: '',
    phone: '',
    newsletter: false,
    notes: ''
  });
  const [selectedPayment, setSelectedPayment] = useState<'nequi' | 'daviplata'>('nequi');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [discount, setDiscount] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const openPaymentSite = () => {
    const url = selectedPayment === 'nequi' 
      ? 'https://www.nequi.com.co/' 
      : 'https://www.daviplata.com/';
    window.open(url, '_blank');
  };
  const openWhatsappProof = () => {
    const payLabel = selectedPayment === 'nequi' ? 'Nequi' : 'DaviPlata';
    const payNumber = selectedPayment === 'nequi' ? CONTACT.nequi : CONTACT.daviplata;
    const message = `Comprobante de pago móvil (${payLabel})\nNúmero: ${payNumber}\nCliente: ${formData.name || ''} ${formData.lastName || ''}\nTel: ${formData.phone || ''}`;
    const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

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
  const subtotal = cart.reduce((acc, i) => acc + getItemPrice(i) * i.quantity, 0);
  const shipping = cart.length > 0 ? 7000 : 0;
  const total = subtotal + shipping;
  const codeMatchesAny = !!appliedCode && cart.some(i => i.codeDiscountActive && i.discountCode && i.discountCode.trim().toLowerCase() === appliedCode!.trim().toLowerCase() && Number(i.codeDiscountPercentage) > 0);
  const savings = (appliedCode && codeMatchesAny) ? cart.reduce((acc, i) => {
    if (i.codeDiscountActive && i.discountCode && i.discountCode.trim().toLowerCase() === appliedCode!.trim().toLowerCase() && Number(i.codeDiscountPercentage) > 0) {
      const base = Number(i.price);
      const pct = Number(i.codeDiscountPercentage);
      return acc + ((base * pct / 100) * i.quantity);
    }
    return acc;
  }, 0) : 0;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFinalize = () => {
    const itemsList = cart.map(i => `- ${i.name} | ${i.selectedSize} | ${i.selectedColor} (x${i.quantity})`).join('\n');
    const payLabel = selectedPayment === 'nequi' ? 'Nequi' : 'DaviPlata';
    const payNumber = selectedPayment === 'nequi' ? CONTACT.nequi : CONTACT.daviplata;
    const message = `*¡Hola MAGENTA!* 💖\nQuiero confirmar mi pedido:\n\n*Cliente:* ${formData.name} ${formData.lastName}\n*Correo:* ${formData.email}\n*Tel:* ${formData.phone}\n*Dirección:* ${formData.address} ${formData.address2 ? ', ' + formData.address2 : ''}, ${formData.city}, ${formData.department}\n\n*Pedido:*\n${itemsList}\n\n*Subtotal:* $${subtotal.toLocaleString()}\n*Envío:* $${shipping.toLocaleString()}\n*Total a pagar:* $${total.toLocaleString()}\n*Pago móvil:* ${payLabel} ${payNumber}\n\nNotas: ${formData.notes || 'Ninguna'}\n\nAdjunto comprobante de pago.`;
    const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    clearCart();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 pt-20 pb-12">
        

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
          <div className="space-y-6">
            <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-serif">Contacto</h3>
                </div>
    
              </div>
              <div className="space-y-4">
                <input className={inputCls} placeholder="Correo electrónico" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                <label className="flex items-center gap-2 text-[#a3a3a3] text-sm">
                  <input type="checkbox" checked={formData.newsletter} onChange={e => setFormData({...formData, newsletter: e.target.checked})} className="w-4 h-4 rounded border-[#404040] bg-[#262626]" />
                  Enviarme novedades y ofertas por correo electrónico
                </label>
              </div>
            </div>

            <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-serif">Entrega</h3>
                <button onClick={() => navigate('/shop')} className="flex items-center gap-2 text-magenta hover:text-white transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                  Volver al carrito
                </button>
              </div>
              <div className="space-y-5">
                <select className={selectCls} value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})}>
                  <option>Colombia</option>
                </select>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input className={inputCls} placeholder="Nombre" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <input className={inputCls} placeholder="Apellidos" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                  <input className={inputCls} placeholder="Teléfono / WhatsApp" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />

                  <input className={inputCls} placeholder="Dirección" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                  <input className={`${inputCls} md:col-start-2`} placeholder="Casa, apartamento, etc. (opcional)" value={formData.address2} onChange={e => setFormData({...formData, address2: e.target.value})} />

                  <input className={inputCls} placeholder="Ciudad" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                  <input className={`${inputCls} md:col-start-1`} placeholder="Departamento" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} />
                  <input className={`${inputCls} md:col-start-2`} placeholder="Código postal" value={formData.postal} onChange={e => setFormData({...formData, postal: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
              <h3 className="text-xl font-serif mb-1">Método de Pago</h3>
              <p className="text-sm text-[#a3a3a3] mb-4">Todas las transferencias son seguras.</p>
              <div className="space-y-3">
                <button type="button" onClick={() => setSelectedPayment('nequi')} className={`w-full flex items-center justify-between bg-[#262626] border ${selectedPayment==='nequi'?'border-magenta':'border-[#404040]'} rounded-lg p-4`}>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border ${selectedPayment==='nequi'?'border-magenta':'border-[#525252]'} flex items-center justify-center">
                      {selectedPayment==='nequi' && <div className="w-3 h-3 rounded-full bg-magenta"></div>}
                    </div>
                    <span>Nequi</span>
                  </div>
                  <span className="px-2 py-1 rounded bg-fuchsia-600 text-white text-xs font-bold">NQ</span>
                </button>
                <button type="button" onClick={() => setSelectedPayment('daviplata')} className={`w-full flex items-center justify-between bg-[#262626] border ${selectedPayment==='daviplata'?'border-magenta':'border-[#404040]'} rounded-lg p-4`}>
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border ${selectedPayment==='daviplata'?'border-magenta':'border-[#525252]'} flex items-center justify-center">
                      {selectedPayment==='daviplata' && <div className="w-3 h-3 rounded-full bg-magenta"></div>}
                    </div>
                    <span>DaviPlata</span>
                  </div>
                  <span className="px-2 py-1 rounded bg-red-600 text-white text-xs font-bold">DV</span>
                </button>
              </div>

              <div className="mt-6">
                <button type="button" onClick={() => handleCopy(selectedPayment==='nequi'?CONTACT.nequi:CONTACT.daviplata, selectedPayment)} className="flex items-center gap-2 px-3 py-2 rounded bg-magenta text-white text-xs">
                  {copiedField ? <CheckCircle size={16} /> : <Copy size={16} />}
                  {copiedField ? 'Copiado' : 'Copiar número'}
                </button>
              </div>

              <div className="mt-4 bg-[#1f1f1f] border border-[#2a2a2a] rounded-lg p-4 text-sm text-[#d4d4d4]">
                <p>
                  Al seleccionar <span className="font-medium">{selectedPayment==='nequi'?'Nequi':'DaviPlata'}</span>, al darle clic serás redirigido y podrás realizar tu pago. Luego debes enviar el comprobante por WhatsApp para confirmar tu pedido.
                </p>
                <div className="mt-3 flex flex-col sm:flex-row gap-3">
                  <button type="button" onClick={openPaymentSite} className="px-4 py-2 rounded bg-white text-black text-xs font-semibold">
                    Ir a {selectedPayment==='nequi'?'Nequi':'DaviPlata'}
                  </button>
                  <button type="button" onClick={openWhatsappProof} className="px-4 py-2 rounded bg-[#25D366] text-black text-xs font-semibold">
                    Enviar comprobante por WhatsApp
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#262626] border border-[#404040] rounded-lg p-3">
                    <p className="text-xs text-[#a3a3a3]">Número para pagar</p>
                    <p className="font-mono text-sm">{selectedPayment==='nequi'?CONTACT.nequi:CONTACT.daviplata}</p>
                  </div>
                  <div className="bg-[#262626] border border-[#404040] rounded-lg p-3">
                    <p className="text-xs text-[#a3a3a3]">WhatsApp de contacto</p>
                    <p className="font-mono text-sm">{CONTACT.phoneDisplay}</p>
                  </div>
                </div>
              </div>
            </div>

            <button onClick={handleFinalize} disabled={!formData.name || !formData.phone} className={`w-full py-4 rounded-lg font-semibold ${(!formData.name || !formData.phone) ? 'bg-magenta/60 cursor-not-allowed' : 'bg-magenta hover:bg-magenta-dark'} transition-colors`}>
              Finalizar Pedido
            </button>
          </div>

          <div className="space-y-6">
            <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 sticky top-20">
              <h3 className="text-xl font-serif mb-4">Resumen del Pedido</h3>
              <div className="space-y-4">
                {cart.map((i) => (
                  <div key={`${i.id}-${i.selectedSize}-${i.selectedColor}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {i.images && i.images.length > 0 ? (
                        <img src={i.images[0]} alt={i.name} className="w-16 h-16 object-cover rounded-lg" />
                      ) : (
                        <div className="relative w-16 h-16 bg-[#262626] rounded-lg" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-magenta text-white text-xs">{i.quantity}</span>
                          <span className="font-medium">{i.name}</span>
                        </div>
                        <p className="text-sm text-[#a3a3a3]">{i.selectedSize}</p>
                      </div>
                    </div>
                    <span className="font-medium">${(getItemPrice(i) * i.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-3">
                <input className="flex-1 bg-[#262626] border border-[#404040] rounded-lg px-4 py-2 text-sm" placeholder="Código de descuento" value={discount} onChange={e => setDiscount(e.target.value)} />
                <button type="button" onClick={() => setAppliedCode(discount)} className="px-4 py-2 bg-white text-black rounded-lg text-sm">Aplicar</button>
              </div>
              {appliedCode && (
                <p className={`mt-2 text-xs ${codeMatchesAny ? 'text-magenta' : 'text-red-400'}`}>
                  {codeMatchesAny ? `Descuento de $${Math.round(savings).toLocaleString()} aplicado` : 'Código incorrecto'}
                </p>
              )}

              <div className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between text-[#a3a3a3]"><span>Subtotal</span><span>${subtotal.toLocaleString()}</span></div>
                <div className="flex justify-between text-[#a3a3a3]"><span>Envío</span><span>${shipping.toLocaleString()}</span></div>
              </div>
              <div className="mt-4 border-t border-[#262626] pt-4 flex justify-between items-center">
                <div>
                  <p className="text-sm text-[#a3a3a3]">COP</p>
                  <p className="text-lg font-serif">Total</p>
                </div>
                <p className="text-2xl text-magenta font-bold">${total.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};