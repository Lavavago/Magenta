import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Product } from '../types';
import { Filter, Search, X, ShoppingCart, MessageCircle } from 'lucide-react';
import { CONTACT } from '../constants';

export const Shop: React.FC = () => {
  const { products, addToCart } = useShop();
  
  // States
  const [filterCategory, setFilterCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');

  // Derived Data
  const categories = ['Todos', ...Array.from(new Set(products.map(p => p.category)))];
  
  const filteredProducts = products.filter(product => {
    const matchCategory = filterCategory === 'Todos' || product.category === filterCategory;
    const matchSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0]);
    setSelectedColor(product.colors[0]);
  };

  const closeProduct = () => setSelectedProduct(null);

  const handleBuyWhatsapp = (product: Product) => {
    const text = `Hola MAGENTA, estoy interesada en el producto *${product.name}* ($${product.price.toLocaleString()}).`;
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="pt-24 pb-20 bg-dark-bg min-h-screen">
      <div className="container mx-auto px-4">
        
        {/* Header */}
        <div className="text-center mb-8 md:mb-12 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-serif mb-4">Catálogo</h1>
          <p className="text-text-muted">Descubre la colección exclusiva</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8 md:mb-12 sticky top-20 z-30 bg-dark-bg/95 backdrop-blur py-4 border-b border-white/5 -mx-4 px-4 md:mx-0 md:px-0 md:top-24">
          {/* Categories */}
          <div className="flex overflow-x-auto gap-4 pb-2 w-full md:w-auto custom-scrollbar no-scrollbar-mobile">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`whitespace-nowrap px-6 py-2 rounded-full border text-sm uppercase tracking-widest transition-all ${
                  filterCategory === cat 
                    ? 'bg-magenta border-magenta text-white' 
                    : 'border-white/20 text-text-muted hover:border-magenta hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-card border border-white/20 rounded-full py-2 pl-10 pr-4 text-sm focus:border-magenta focus:outline-none"
            />
            <Search className="absolute left-3 top-2.5 text-text-muted w-4 h-4" />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.map((product) => (
            <div key={product.id} className="group animate-fade-in" onClick={() => openProduct(product)}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 cursor-pointer">
                {/* Main Image */}
                <img 
                  src={product.images[0]} 
                  alt={product.name} 
                  className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-0 absolute inset-0"
                />
                {/* Hover Image */}
                <img 
                  src={product.images[1] || product.images[0]} 
                  alt={product.name} 
                  className="w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 absolute inset-0 transform group-hover:scale-105 transition-transform duration-700"
                />
                
                {/* Tags */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {product.isNew && <span className="bg-white text-black text-[10px] font-bold px-2 py-1 uppercase tracking-wider">Nuevo</span>}
                  {product.isBestSeller && <span className="bg-magenta text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider">Best Seller</span>}
                </div>

                {/* Quick Add Overlay - Desktop Only */}
                <button className="hidden md:block absolute bottom-0 left-0 w-full bg-black/70 text-white py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 font-serif uppercase tracking-widest text-sm hover:bg-magenta">
                  Ver Rápido
                </button>
              </div>

              <div>
                <h3 className="font-serif text-lg group-hover:text-magenta transition-colors cursor-pointer">{product.name}</h3>
                <p className="text-gray-400 font-light mt-1">${product.price.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-20 text-text-muted">
            <p className="text-xl">No encontramos productos con esos filtros.</p>
            <button onClick={() => {setFilterCategory('Todos'); setSearchQuery('');}} className="mt-4 text-magenta underline">
              Ver todo
            </button>
          </div>
        )}
      </div>

      {/* PRODUCT MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 md:p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeProduct}></div>
          
          <div className="bg-dark-surface w-full h-full md:h-auto md:max-w-4xl md:max-h-[90vh] overflow-y-auto rounded-none md:rounded-xl relative flex flex-col md:flex-row shadow-2xl border border-white/10 animate-slide-up">
            <button className="absolute top-4 right-4 z-10 bg-black/50 rounded-full p-2 text-white hover:bg-magenta transition-colors" onClick={closeProduct}>
              <X size={24} />
            </button>

            {/* Gallery */}
            <div className="md:w-1/2 bg-black/50">
               <div className="grid grid-cols-1 gap-1 md:gap-2 md:p-2">
                 {selectedProduct.images.map((img, idx) => (
                   <img key={idx} src={img} alt="" className="w-full object-cover aspect-[3/4] md:rounded" />
                 ))}
               </div>
            </div>

            {/* Info */}
            <div className="md:w-1/2 p-6 md:p-12 sticky top-0 h-fit bg-dark-surface">
              <span className="text-magenta text-sm font-bold uppercase tracking-wider mb-2 block">{selectedProduct.category}</span>
              <h2 className="text-2xl md:text-3xl font-serif mb-4">{selectedProduct.name}</h2>
              {selectedProduct.hasDiscount && selectedProduct.originalPrice ? (
                <div className="mb-6 border-b border-white/10 pb-6 flex items-center gap-3">
                  <p className="text-2xl font-bold text-magenta">${selectedProduct.price.toLocaleString()}</p>
                  <p className="text-lg text-gray-500 line-through">${selectedProduct.originalPrice.toLocaleString()}</p>
                  <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm">-{selectedProduct.discountPercentage}%</span>
                </div>
              ) : (
                <p className="text-2xl text-white font-light mb-6 border-b border-white/10 pb-6">${selectedProduct.price.toLocaleString()}</p>
              )}
              
              <p className="text-text-muted leading-relaxed mb-6">{selectedProduct.description}</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {selectedProduct.material && (
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-400">Material</p>
                    <p className="text-white/80">{selectedProduct.material}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">Stock</p>
                  <p className="text-white/80">{selectedProduct.stock} unidades</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">Colores</p>
                  <p className="text-white/80">{selectedProduct.colors.join(', ')}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">Tallas</p>
                  <p className="text-white/80">{selectedProduct.sizes.join(', ')}</p>
                </div>
              </div>

              {/* Selectors */}
              <div className="space-y-6 mb-8">
                <div>
                  <label className="block text-sm uppercase tracking-wider mb-3 text-gray-400">Color</label>
                  <div className="flex gap-3">
                    {selectedProduct.colors.map(color => (
                      <button 
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 border text-sm ${selectedColor === color ? 'border-magenta text-magenta bg-magenta/10' : 'border-white/20 text-text-muted hover:border-white'}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm uppercase tracking-wider mb-3 text-gray-400">Talla</label>
                  <div className="flex gap-3">
                    {selectedProduct.sizes.map(size => (
                      <button 
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-12 h-12 flex items-center justify-center border text-sm rounded-full ${selectedSize === size ? 'border-magenta text-white bg-magenta' : 'border-white/20 text-text-muted hover:border-white'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2 hover:text-white cursor-pointer underline">Guía de tallas</p>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-4 pb-8 md:pb-0">
                <button 
                  onClick={() => {
                    addToCart(selectedProduct, selectedSize, selectedColor);
                    closeProduct();
                  }}
                  className="w-full bg-white text-black py-4 font-bold uppercase tracking-widest hover:bg-magenta hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={18} /> Agregar al Carrito
                </button>
                
                <button 
                  onClick={() => handleBuyWhatsapp(selectedProduct)}
                  className="w-full bg-transparent border border-white/20 text-white py-4 font-bold uppercase tracking-widest hover:bg-[#25D366] hover:border-[#25D366] hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle size={18} /> Comprar en WhatsApp
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};