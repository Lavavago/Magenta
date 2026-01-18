import React, { useState } from 'react';
import { useShop, supabase } from '../context/ShopContext';
import { Product } from '../types';
import { Trash2, PlusCircle, LayoutDashboard, Package, Upload, Edit2, CheckCircle } from 'lucide-react';
import { AdminLogin } from '../components/AdminLogin';
import { useNavigate } from 'react-router-dom';

interface ProductForm extends Partial<Product> {
  size?: string;
  color?: string;
  material?: string;
  discount?: boolean;
  discountPercentage?: number;
  discountCode?: string;
  codeDiscountActive?: boolean;
  codeDiscountPercentage?: number;
}

export const Admin: React.FC = () => {
  const { products, addProduct, deleteProduct, updateProduct } = useShop();
  const [activeTab, setActiveTab] = useState<'products' | 'collections'>('products');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const navigate = useNavigate();
  const [sizeInput, setSizeInput] = useState<string>('');
  const [useOtherCategory, setUseOtherCategory] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  
  // Minimal form state for adding product
  const [newProduct, setNewProduct] = useState<ProductForm>({
    name: '',
    price: 0,
    category: 'Bodys',
    description: '',
    images: [],
    stock: 1,
    sizes: ['M'],
    colors: [],
    size: 'M',
    color: '',
    material: '',
    discount: false,
    discountPercentage: 0,
    discountCode: '',
    codeDiscountActive: false,
    codeDiscountPercentage: 0
  });

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
    setShowProductModal(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProduct.name && newProduct.price) {
      // Calcular precio original y precio con descuento
      const originalPrice = Number(newProduct.price);
      const discountPercentage = newProduct.discount ? (newProduct.discountPercentage || 0) : 0;
      const discountedPrice = newProduct.discount
        ? originalPrice - (originalPrice * discountPercentage / 100)
        : originalPrice;
      const sizes = (newProduct.sizes && newProduct.sizes.length ? newProduct.sizes : (newProduct.size ? [newProduct.size] : ['S', 'M', 'L']));
      const colors = newProduct.color ? [newProduct.color] : (newProduct.colors && newProduct.colors.length ? newProduct.colors : ['Negro']);
      if (editingId) {
        updateProduct(editingId, {
          name: newProduct.name || '',
          price: discountedPrice,
          originalPrice: originalPrice,
          category: newProduct.category || 'Bodys',
          description: newProduct.description || '',
          images: newProduct.images || [],
          stock: Number(newProduct.stock),
          sizes,
          colors,
          material: newProduct.material || '',
          hasDiscount: newProduct.discount || false,
          discountPercentage: discountPercentage,
          discountCode: newProduct.discountCode || '',
          codeDiscountActive: !!newProduct.codeDiscountActive,
          codeDiscountPercentage: Number(newProduct.codeDiscountPercentage || 0),
          isNew: true
        });
      } else {
        addProduct({
          id: Date.now().toString(),
          name: newProduct.name,
          price: discountedPrice,
          originalPrice: originalPrice,
          category: newProduct.category || 'Bodys',
          description: newProduct.description || '',
          images: newProduct.images || [],
          stock: Number(newProduct.stock),
          sizes,
          colors,
          material: newProduct.material || '',
          isNew: true,
          hasDiscount: newProduct.discount || false,
          discountPercentage: discountPercentage,
          discountCode: newProduct.discountCode || '',
          codeDiscountActive: !!newProduct.codeDiscountActive,
          codeDiscountPercentage: Number(newProduct.codeDiscountPercentage || 0)
        } as Product);
      }
      
      // Limpiar el formulario
      setNewProduct({
        name: '',
        price: 0,
        category: 'Bodys',
        description: '',
        images: [],
        stock: 1,
        sizes: ['M'],
        colors: [],
        size: 'M',
        color: '',
        material: '',
        discount: false,
        discountPercentage: 0,
        discountCode: '',
        codeDiscountActive: false,
        codeDiscountPercentage: 0
      });
      setSelectedImages([]);
      setEditingId(null);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const addSize = () => {
    const parts = sizeInput
      .split(/[\s,]+/)
      .map(p => p.trim().toUpperCase())
      .filter(Boolean);
    if (parts.length === 0) return;
    setNewProduct(prev => ({
      ...prev,
      sizes: Array.from(new Set([...(prev.sizes || []), ...parts]))
    }));
    setSizeInput('');
  };

  const removeSize = (s: string) => {
    setNewProduct(prev => ({
      ...prev,
      sizes: (prev.sizes || []).filter(x => x !== s)
    }));
  };

const sha256Hex = async (input: string) => {
  const data = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
};

const handleLogin = async (username: string, password: string) => {
  try {
    const { data, error } = await supabase
      .from('admin_credentials')
      .select('password_hash')
      .eq('username', username)
      .single();
    if (error || !data?.password_hash) {
      alert('Usuario o contraseña inválidos');
      return;
    }
    const providedHash = await sha256Hex(password);
    if (providedHash === data.password_hash) {
      setIsAuthenticated(true);
      return;
    }
    alert('Usuario o contraseña inválidos');
  } catch (e) {
    alert('Error de autenticación');
  }
};

const handleForgotPassword = async () => {
  navigate('/code-recovery');
};

 

  const handleBack = () => {
    navigate('/');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file: File) => {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
          alert('La imagen no puede pesar más de 10MB');
          return;
        }

        const reader = new FileReader();
        reader.onload = (event: ProgressEvent<FileReader>) => {
          const base64 = event.target?.result as string;
          setSelectedImages((prev: string[]) => [...prev, base64]);
          setNewProduct((prev: Partial<Product>) => ({
            ...prev,
            images: [...(prev.images || []), base64]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev: string[]) => prev.filter((_: string, i: number) => i !== index));
    setNewProduct((prev: Partial<Product>) => ({
      ...prev,
      images: (prev.images || []).filter((_: string, i: number) => i !== index)
    }));
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setNewProduct({
      name: p.name,
      price: p.originalPrice ?? p.price,
      category: p.category,
      description: p.description,
      images: p.images,
      stock: p.stock,
      sizes: p.sizes,
      colors: p.colors,
      color: (p.colors && p.colors.length > 0) ? p.colors[0] : '',
      material: p.material,
      discount: !!p.hasDiscount,
      discountPercentage: p.discountPercentage ?? 0,
      discountCode: p.discountCode || '',
      codeDiscountActive: !!p.codeDiscountActive,
      codeDiscountPercentage: p.codeDiscountPercentage ?? 0
    });
    setSelectedImages(p.images);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {!isAuthenticated ? (
        <AdminLogin onBack={handleBack} onLogin={handleLogin} onForgotPassword={handleForgotPassword} onRecoveryCode={() => navigate('/code-recovery')} />
      ) : (
        <div className="min-h-screen bg-dark-bg pt-24 px-4 pb-12">
          <div className="container mx-auto">
           {showToast && (
             <div className="fixed bottom-6 right-6 z-50">
               <div className="flex items-center gap-3 bg-dark-surface border border-white/10 rounded-lg px-4 py-3 shadow-xl">
                 <CheckCircle className="text-magenta" size={20} />
                 <span className="text-sm text-white/90">Producto guardado correctamente</span>
               </div>
             </div>
           )}
           <h1 className="text-3xl font-serif mb-8 text-magenta"></h1>

        <div className="flex gap-4 mb-8">
          <button 
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg border ${activeTab === 'products' ? 'bg-magenta border-magenta text-white' : 'border-white/10 hover:bg-white/5'}`}
          >
            <Package size={20} /> Productos
          </button>
          <button 
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-white/10 opacity-50 cursor-not-allowed"
            title="Próximamente"
          >
            <LayoutDashboard size={20} /> Colecciones
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="bg-dark-surface p-6 rounded-xl border border-white/10 h-fit">
            <h3 className="text-xl mb-6 font-serif flex items-center gap-2"><PlusCircle size={20} className="text-magenta"/> Nuevo Producto</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Nombre</label>
                <input 
                  className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                  value={newProduct.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, name: e.target.value})}
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Precio</label>
                   <input 
                     type="number"
                     className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                     value={newProduct.price}
                     onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, price: Number(e.target.value)})}
                     required 
                   />
                </div>
                 <div>
                   <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Stock</label>
                   <input 
                     type="number"
                     className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                     value={newProduct.stock}
                     onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                   />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Categoría</label>
                <select 
                   className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                   value={useOtherCategory ? 'Otros' : (newProduct.category || '')}
                   onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                     const val = e.target.value;
                     if (val === 'Otros') {
                       setUseOtherCategory(true);
                       setNewProduct({...newProduct, category: ''});
                     } else {
                       setUseOtherCategory(false);
                       setNewProduct({...newProduct, category: val});
                     }
                   }}
                >
                  <option value="Bodys">Bodys</option>
                  <option value="Tops">Tops</option>
                  <option value="Enterizos">Enterizos</option>
                  <option value="Corsets">Corsets</option>
                  <option value="Blusas">Blusas</option>
                  <option value="Otros">Otros</option>
                </select>
                {useOtherCategory && (
                  <input 
                    type="text"
                    placeholder="Nueva categoría"
                    className="mt-2 w-full bg-dark-bg border border-white/10 p-2 rounded text-white placeholder:text-gray-600"
                    value={newProduct.category || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, category: e.target.value})}
                  />
                )}
              </div>

              {/* Talla, Color y Material */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-3">
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Talla</label>
                  <div className="bg-dark-bg border border-white/10 rounded px-2 py-1 flex flex-wrap items-center gap-1">
                    {(newProduct.sizes || []).map((s: string) => (
                      <span key={s} className="px-2 py-0.5 bg-white/10 rounded text-[11px] flex items-center gap-1">
                        {s}
                        <button type="button" onClick={() => removeSize(s)} className="text-red-400 hover:text-red-300">×</button>
                      </span>
                    ))}
                    <input 
                      type="text"
                      placeholder="Ej. XS, S, M"
                      className="flex-1 min-w-[140px] bg-transparent p-1 text-white placeholder:text-gray-600 focus:outline-none"
                      value={sizeInput}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSizeInput(e.target.value)}
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.preventDefault(); addSize(); } }}
                    />
                    <button type="button" onClick={addSize} className="px-3 py-1 bg-white text-black rounded text-xs font-semibold">Añadir</button>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">Presiona Enter o escribe separado por comas para agregar.</p>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                    Color
                  </label>
                  <input 
                    type="text"
                    placeholder="Color"
                    className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white placeholder:text-gray-600"
                    value={newProduct.color}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, color: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                    Material
                  </label>
                  <input 
                    type="text"
                    placeholder="Material"
                    className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white placeholder:text-gray-600"
                    value={newProduct.material}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, material: e.target.value})}
                  />
                </div>
              </div>
              
              {/* Descuento */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Descuento</label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setNewProduct({...newProduct, discount: !newProduct.discount})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      newProduct.discount ? 'bg-magenta' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        newProduct.discount ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-gray-300">
                    {newProduct.discount ? 'Con descuento' : 'Sin descuento'}
                  </span>
                </div>
                {newProduct.discount && (
                  <div className="mt-2 space-y-2">
                    <input
                      type="number"
                      placeholder="Porcentaje de descuento"
                      className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                      value={newProduct.discountPercentage || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, discountPercentage: Number(e.target.value)})}
                      min="0"
                      max="100"
                    />
                  </div>
                )}
              </div>

              {/* Descuento con código (independiente) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Descuento con código</label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setNewProduct({...newProduct, codeDiscountActive: !newProduct.codeDiscountActive})}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      newProduct.codeDiscountActive ? 'bg-magenta' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        newProduct.codeDiscountActive ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-gray-300">
                    {newProduct.codeDiscountActive ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                {newProduct.codeDiscountActive && (
                  <div className="mt-2 space-y-2">
                    <input
                      type="text"
                      placeholder="Código de descuento"
                      className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                      value={newProduct.discountCode || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, discountCode: e.target.value})}
                    />
                    <input
                      type="number"
                      placeholder="Porcentaje (código)"
                      className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white"
                      value={newProduct.codeDiscountPercentage || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, codeDiscountPercentage: Number(e.target.value)})}
                      min="0"
                      max="100"
                    />
                  </div>
                )}
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Descripción</label>
                <textarea
                  className="w-full bg-dark-bg border border-white/10 p-2 rounded text-white h-20 resize-none"
                  placeholder="Descripción del producto"
                  value={newProduct.description || ''}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>

              {/* Fotos del Producto */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Fotos del Producto</label>
                <label className="border-2 border-dashed border-white/10 rounded-lg p-4 text-center mb-4 cursor-pointer hover:border-white/20 transition-colors block">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Upload className="w-8 h-8 text-gray-400" />
                    <p className="text-sm text-gray-400">Haz clic para cargar fotos</p>
                    <p className="text-xs text-gray-500">PNG, JPG hasta 10MB</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
                
                {/* Preview de imágenes */}
                {selectedImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {selectedImages.map((image: string, index: number) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Producto ${index + 1}`}
                          className="w-full h-20 object-cover rounded border border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button className="w-full bg-magenta text-white py-3 font-bold rounded hover:bg-magenta-dark transition">
                  {editingId ? 'Guardar Cambios' : 'Guardar Producto'}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setSelectedImages([]); setNewProduct({ name: '', price: 0, category: 'Bodys', description: '', images: [], stock: 1, sizes: ['M'], colors: [], size: 'M', color: '', material: '', discount: false, discountPercentage: 0 }); }} className="px-4 py-3 border border-white/10 rounded hover:bg-white/10">
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List */}
          <div className="lg:col-span-2 bg-dark-surface p-6 rounded-xl border border-white/10">
            <h3 className="text-xl mb-6 font-serif">Inventario Actual</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                    <th className="p-4">Img</th>
                    <th className="p-4">Nombre</th>
                    <th className="p-4">Precio</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p: Product) => (
                    <tr 
                      key={p.id} 
                      className="border-b border-white/5 hover:bg-white/5 transition cursor-pointer"
                      onClick={() => handleProductClick(p)}
                    >
                      <td className="p-4">
                        <img src={p.images[0] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjMzMzIi8+CjxwYXRoIGQ9Ik0yMCAyNUMxNy4yNSAyNSAxNSAyMi43NSAxNSAyMEMxNSAxNy4yNSAxNy4yNSAxNSAyMCAxNUMyMi43NSAxNSAyNSAxNy4yNSAyNSAyMEMyNSAyMi43NSAyMi43NSAyNSAyMCAyNVoiIGZpbGw9IiM2NjYiLz4KPC9zdmc+'} alt="" className="w-10 h-10 object-cover rounded" />
                      </td>
                      <td className="p-4 font-medium">{p.name}</td>
                      <td className="p-4">
                        {p.hasDiscount && p.originalPrice ? (
                          <div className="flex items-center gap-2">
                            <span className="text-magenta font-bold">
                              ${p.price.toLocaleString()}
                            </span>
                            <span className="text-gray-500 text-sm line-through">
                              ${p.originalPrice.toLocaleString()}
                            </span>
                            <span className="px-1 py-0.5 bg-red-500/20 text-red-400 rounded text-xs">
                              -{p.discountPercentage}%
                            </span>
                          </div>
                        ) : (
                          <span>${p.price.toLocaleString()}</span>
                        )}
                      </td>
                      <td className="p-4">{p.stock}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              startEdit(p);
                            }}
                            className="text-white/70 hover:text-white p-2"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteProduct(p.id);
                            }}
                            className="text-red-400 hover:text-red-300 p-2"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* Modal de detalles del producto */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface rounded-xl border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-serif">Detalles del Producto</h2>
                <button 
                  onClick={closeProductModal}
                  className="text-white/60 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Imágenes */}
                <div>
                  <h3 className="text-lg mb-4">Imágenes</h3>
                  <div className="space-y-4">
                    {selectedProduct.images.map((image, index) => (
                      <img 
                        key={index}
                        src={image} 
                        alt={`${selectedProduct.name} ${index + 1}`}
                        className="w-full object-cover aspect-[3/4] rounded-lg"
                      />
                    ))}
                  </div>
                </div>

                {/* Información */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg mb-2">Nombre</h3>
                    <p className="text-white/80">{selectedProduct.name}</p>
                  </div>

                  <div>
                    <h3 className="text-lg mb-2">Precio</h3>
                    {selectedProduct.hasDiscount && selectedProduct.originalPrice ? (
                      <div className="flex items-center gap-3">
                        <p className="text-2xl font-bold text-magenta">
                          ${selectedProduct.price.toLocaleString()}
                        </p>
                        <p className="text-lg text-gray-500 line-through">
                          ${selectedProduct.originalPrice.toLocaleString()}
                        </p>
                        <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm">
                          -{selectedProduct.discountPercentage}%
                        </span>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-magenta">${selectedProduct.price.toLocaleString()}</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg mb-2">Categoría</h3>
                    <p className="text-white/80">{selectedProduct.category}</p>
                  </div>

                  <div>
                    <h3 className="text-lg mb-2">Descripción</h3>
                    <p className="text-white/80">{selectedProduct.description}</p>
                  </div>

                  {selectedProduct.material && (
                    <div>
                      <h3 className="text-lg mb-2">Material</h3>
                      <p className="text-white/80">{selectedProduct.material}</p>
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg mb-2">Stock</h3>
                    <p className="text-white/80">{selectedProduct.stock} unidades</p>
                  </div>

                  <div>
                    <h3 className="text-lg mb-2">Tallas</h3>
                    <div className="flex gap-2">
                      {selectedProduct.sizes.map((size, index) => (
                        <span key={index} className="px-3 py-1 bg-white/10 rounded text-sm">
                          {size}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg mb-2">Colores</h3>
                    <div className="flex gap-2">
                      {selectedProduct.colors.map((color, index) => (
                        <span key={index} className="px-3 py-1 bg-white/10 rounded text-sm">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedProduct.isNew && (
                    <div>
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-sm">
                        Nuevo
                      </span>
                    </div>
                  )}

                  {selectedProduct.isBestSeller && (
                    <div>
                      <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">
                        Más Vendido
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  onClick={closeProductModal}
                  className="px-6 py-2 bg-magenta hover:bg-magenta/80 rounded-lg transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
      )}
    </>
  );
};
