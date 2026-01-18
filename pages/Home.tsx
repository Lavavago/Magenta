import React, { useEffect, useState } from 'react';
import { VIDEO_URL, CONTACT } from '../constants';
import { ArrowRight, Star, ShieldCheck, Sparkles, Phone, MapPin, MessageCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart, products } = useShop();
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const availableSizes = ['XS','S','M','L','XL','Talla Única'];
  const [sizeFilter, setSizeFilter] = useState<string | null>(null);

  const featuredProducts = products.filter(p => p.isNew && (!sizeFilter || (p.sizes || []).includes(sizeFilter)));

  const handleNavigateToAdmin = () => {
    navigate('/admin');
  };

  return (
    <div className="bg-dark-bg">
      {/* HERO SECTION */}
      <section className="relative h-screen w-full overflow-hidden">
        {/* Background Video */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            onLoadedData={() => setIsVideoLoaded(true)}
            className={`w-full h-full object-cover transition-opacity duration-1000 ${isVideoLoaded ? 'opacity-50' : 'opacity-0'}`}
          >
            <source src={VIDEO_URL} type="video/webm" />
          </video>
          {/* Fallback/Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/60 to-transparent"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4 animate-slide-up">
          <h2 className="text-sm md:text-xl uppercase tracking-[0.3em] mb-4 text-magenta-light font-sans">Exclusive Womenswear</h2>
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif text-white mb-8 leading-tight">
            MAGENTA
          </h1>
          <p className="text-lg md:text-2xl font-light text-gray-200 mb-10 max-w-2xl font-sans px-4">
            Bodys finos. Presencia que se nota.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full sm:w-auto px-6 sm:px-0">
            <Link 
              to="/shop" 
              className="bg-magenta hover:bg-magenta-dark text-white px-8 py-4 text-sm uppercase tracking-widest font-bold transition-all hover:shadow-[0_0_20px_rgba(208,75,120,0.5)] border border-transparent text-center"
            >
              Ver Colección
            </Link>
            <Link 
              to="/shop" 
              className="bg-transparent hover:bg-white/10 text-white border border-white px-8 py-4 text-sm uppercase tracking-widest font-bold transition-all backdrop-blur-sm text-center"
            >
              Comprar Ahora
            </Link>
          </div>
          
          {/* Admin Access Button */}
          <div className="mt-16 pt-8 border-t border-white/10">
            <button 
              onClick={handleNavigateToAdmin}
              className="text-sm text-gray-400 hover:text-[#E91E8C] transition-colors uppercase tracking-wider"
            >
              Acceso Administrador →
            </button>
          </div>
        </div>
      </section>

      {/* NEW COLLECTION PREVIEW */}
      <section className="py-16 md:py-24 px-4 bg-dark-bg">
        <div className="container mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif mb-2">Nueva Colección</h2>
              <div className="h-1 w-20 bg-magenta"></div>
            </div>
            <Link to="/shop" className="hidden md:flex items-center text-magenta hover:text-white transition-colors text-sm uppercase tracking-widest gap-2">
              Ver todo <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-text-muted">Tallas disponibles:</span>
            {availableSizes.map(s => (
              <button
                key={s}
                onClick={() => setSizeFilter(prev => prev === s ? null : s)}
                className={`px-3 py-1 rounded-full border transition-colors ${sizeFilter === s ? 'bg-magenta text-white border-magenta' : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'}`}
              >
                {s}
              </button>
            ))}
            {sizeFilter && (
              <button
                onClick={() => setSizeFilter(null)}
                className="ml-2 px-3 py-1 rounded-full border border-white/10 text-white/80 hover:bg-white/10"
              >
                Ver todo
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {featuredProducts.length > 0 ? featuredProducts.map((product) => (
              <div key={product.id} className="group relative cursor-pointer" onClick={() => navigate('/shop')}>
                <div className="overflow-hidden rounded-lg aspect-[3/4] mb-4 relative">
                  <img 
                    src={product.images[0]} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {product.isNew && (
                    <span className="absolute top-4 left-4 bg-white text-black text-xs font-bold px-3 py-1 uppercase tracking-wider">
                      Nuevo
                    </span>
                  )}
                  {/* Hover Overlay - Hidden on touch devices to prevent stuck hover states */}
                  <div className="hidden md:flex absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center">
                    <span className="text-white border border-white px-6 py-2 uppercase tracking-widest text-xs hover:bg-white hover:text-black transition-colors">
                      Ver Detalle
                    </span>
                  </div>
                  
                  {/* Discount Badge */}
                  {product.hasDiscount && (
                    <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                      -{product.discountPercentage}%
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-serif group-hover:text-magenta transition-colors">{product.name}</h3>
                
                {/* Price Section */}
                <div className="mt-1">
                  {product.hasDiscount && product.originalPrice ? (
                    <div className="flex items-center gap-2">
                      <span className="text-magenta font-bold text-lg">
                        ${product.price.toLocaleString()}
                      </span>
                      <span className="text-gray-500 text-sm line-through">
                        ${product.originalPrice.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <p className="text-gray-400">${product.price.toLocaleString()}</p>
                  )}
                </div>

                <div className="mt-2 space-y-1 text-sm text-text-muted">
                  <p>
                    <span className="text-white/80">Categoría</span> {product.category}
                  </p>
                  {product.material && (
                    <p>
                      <span className="text-white/80">Material</span> {product.material}
                    </p>
                  )}
                  {product.colors && product.colors.length > 0 && (
                    <p>
                      <span className="text-white/80">Colores</span> {product.colors.join(', ')}
                    </p>
                  )}
                  {product.sizes && product.sizes.length > 0 && (
                    <p>
                      <span className="text-white/80">Tallas</span> {product.sizes.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            )) : (
              <div className="col-span-1 sm:col-span-2 md:col-span-3 text-center text-text-muted py-12">
                <p className="text-lg">Aún no hay nuevos productos cargados.</p>
                <Link to="/shop" className="mt-4 inline-block text-magenta underline">Ver todo</Link>
              </div>
            )}
          </div>
          
          <div className="mt-8 text-center md:hidden">
            <Link to="/shop" className="inline-flex items-center text-magenta uppercase tracking-widest gap-2">
              Ver todo <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* BOUTIQUE EXPERIENCE */}
      <section id="experience" className="py-16 md:py-24 bg-dark-surface relative overflow-hidden">
        {/* Decorative Glow */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-magenta/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif mb-4">The Boutique Experience</h2>
            <p className="text-text-muted max-w-xl mx-auto">Más que ropa, entregamos sofisticación y confianza en cada detalle.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 text-center">
            <div className="p-8 border border-white/5 bg-white/5 backdrop-blur-sm rounded-lg hover:border-magenta/30 transition-colors">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-6 border border-magenta text-magenta shadow-[0_0_15px_rgba(208,75,120,0.3)]">
                <Sparkles />
              </div>
              <h3 className="font-serif text-xl mb-3">Diseño Exclusivo</h3>
              <p className="text-sm text-text-muted leading-relaxed">Prendas únicas seleccionadas para destacar tu silueta con una horma perfecta.</p>
            </div>
            <div className="p-8 border border-white/5 bg-white/5 backdrop-blur-sm rounded-lg hover:border-magenta/30 transition-colors">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-6 border border-magenta text-magenta shadow-[0_0_15px_rgba(208,75,120,0.3)]">
                <Star />
              </div>
              <h3 className="font-serif text-xl mb-3">Calidad Premium</h3>
              <p className="text-sm text-text-muted leading-relaxed">Texturas tipo terciopelo, sedas y mallas de alta resistencia que se sienten como una segunda piel.</p>
            </div>
            <div className="p-8 border border-white/5 bg-white/5 backdrop-blur-sm rounded-lg hover:border-magenta/30 transition-colors">
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-6 border border-magenta text-magenta shadow-[0_0_15px_rgba(208,75,120,0.3)]">
                <ShieldCheck />
              </div>
              <h3 className="font-serif text-xl mb-3">Asesoría Personal</h3>
              <p className="text-sm text-text-muted leading-relaxed">Atención directa por WhatsApp para ayudarte a elegir la prenda ideal.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-16 md:py-24 bg-dark-bg border-t border-white/5">
        <div className="container mx-auto px-4">
           <div className="flex flex-col md:flex-row gap-12 items-center">
             <div className="md:w-1/2 space-y-8 text-center md:text-left">
                <h2 className="text-3xl md:text-4xl font-serif mb-6 text-white">Hablemos de Estilo</h2>
                <div className="flex items-start gap-4 text-left">
                  <div className="w-12 h-12 rounded-full bg-magenta/10 flex items-center justify-center text-magenta shrink-0">
                    <MessageCircle />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-1">Atención Personalizada</h4>
                    <p className="text-text-muted">Escríbenos a WhatsApp. {CONTACT.adminName} te asesorará personalmente.</p>
                    <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer" className="text-magenta font-bold mt-2 inline-block hover:underline">Chat en WhatsApp</a>
                  </div>
                </div>
                <div className="flex items-start gap-4 text-left">
                   <div className="w-12 h-12 rounded-full bg-magenta/10 flex items-center justify-center text-magenta shrink-0">
                    <MapPin />
                  </div>
                   <div>
                    <h4 className="text-lg font-bold mb-1">Visítanos</h4>
                    <p className="text-text-muted">{CONTACT.address}</p>
                  </div>
                </div>
             </div>
             
             <div className="md:w-1/2 w-full h-64 md:h-80 bg-dark-card rounded-xl overflow-hidden shadow-2xl relative group">
                {/* Embed a placeholder style map or image */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors z-10 pointer-events-none"></div>
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3976.992688463943!2d-75.6664!3d4.5389!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNMKwMzInMjAuMCJOIDc1wrAzOSc1OS4wIlc!5e0!3m2!1sen!2sco!4v1600000000000!5m2!1sen!2sco" 
                  width="100%" 
                  height="100%" 
                  style={{border:0}} 
                  allowFullScreen 
                  loading="lazy"
                  title="Magenta Location Detail"
                ></iframe>
             </div>
           </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-24 bg-magenta-dark relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <h2 className="text-3xl md:text-5xl font-serif text-white mb-6">Eleva tu estilo hoy</h2>
            <p className="text-white/90 text-lg mb-8">Descubre por qué MAGENTA es la elección de las mujeres que saben lo que quieren.</p>
            <Link to="/shop" className="inline-block bg-white text-magenta font-bold uppercase tracking-widest px-10 py-4 hover:bg-black hover:text-white transition-colors duration-300">
                Ir a la Tienda
            </Link>
          </div>
      </section>
    </div>
  );
};
