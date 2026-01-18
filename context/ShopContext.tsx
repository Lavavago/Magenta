import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { Product, CartItem, Collection } from "../types";
import { MOCK_PRODUCTS, MOCK_COLLECTIONS } from "../constants";

interface ShopContextType {
  products: Product[];
  collections: Collection[];
  cart: CartItem[];
  isCartOpen: boolean;
  addToCart: (product: Product, size: string, color: string) => void;
  removeFromCart: (itemId: string, size: string, color: string) => void;
  increaseQuantity: (itemId: string, size: string, color: string) => void;
  decreaseQuantity: (itemId: string, size: string, color: string) => void;
  toggleCart: () => void;
  clearCart: () => void;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateProduct: (id: string, changes: Partial<Product>) => void;
  syncProducts: () => Promise<void>;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

/* ================= SUPABASE CONFIG ================= */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseKey);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const raw = localStorage.getItem("magenta_products");
    return raw ? JSON.parse(raw) : MOCK_PRODUCTS;
  });

  // Ref para evitar que fetchRemote dispare un saveRemote innecesario
  const isInitialMount = useRef(true);

  const [collections] = useState<Collection[]>(MOCK_COLLECTIONS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const toggleCart = () => setIsCartOpen(!isCartOpen);

  /* ================= CARRITO LOGIC ================= */
  const addToCart = (product: Product, size: string, color: string) => {
    setCart(prev => {
      const existing = prev.find(
        item => item.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (existing) {
        return prev.map(item =>
          item.id === product.id && item.selectedSize === size && item.selectedColor === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, selectedSize: size, selectedColor: color, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string, size: string, color: string) => {
    setCart(prev => prev.filter(item => !(item.id === itemId && item.selectedSize === size && item.selectedColor === color)));
  };

  const increaseQuantity = (itemId: string, size: string, color: string) => {
    setCart(prev =>
      prev.map(item =>
        item.id === itemId && item.selectedSize === size && item.selectedColor === color
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (itemId: string, size: string, color: string) => {
    setCart(prev =>
      prev.flatMap(item => {
        if (item.id === itemId && item.selectedSize === size && item.selectedColor === color) {
          const q = item.quantity - 1;
          return q <= 0 ? [] : [{ ...item, quantity: q }];
        }
        return [item];
      })
    );
  };

  const clearCart = () => setCart([]);

  /* ================= ADMIN ACTIONS ================= */
  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const updateProduct = (id: string, changes: Partial<Product>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...changes } : p)));
  };

  /* ============ SUPABASE SYNC LOGIC ============ */

  const fetchRemote = async () => {
    try {
      // Añadimos un t=timestamp para evitar que el navegador use una versión vieja cacheada
      const { data, error } = await supabase.storage
        .from("magenta")
        .download(`products.json?t=${Date.now()}`);
      
      if (error) {
        console.warn("Aviso: El archivo remoto no se pudo bajar (puede ser nuevo).");
        return;
      }

      const text = await data.text();
      const remote = JSON.parse(text);
      
      if (Array.isArray(remote)) {
        // Desactivamos temporalmente el guardado para no re-subir lo que acabamos de bajar
        isInitialMount.current = true;
        setProducts(remote);
        localStorage.setItem("magenta_products", text);
      }
    } catch (e) {
      console.error("Error al procesar datos remotos:", e);
    }
  };

  const saveRemote = async (currentProducts: Product[]) => {
    try {
      const content = JSON.stringify(currentProducts);
      
      const { error } = await supabase.storage
        .from("magenta")
        .upload("products.json", content, {
          contentType: "application/json",
          upsert: true
        });

      if (error) {
        console.error("ERROR SUPABASE:", error.message);
        return;
      }

      console.log("✅ Sincronizado en la nube");

      // Notificar a otras pestañas
      const channel = supabase.channel("products_channel");
      await channel.send({
        type: "broadcast",
        event: "products_updated",
        payload: { updated: true }
      });

    } catch (e) {
      console.error("Error técnico en saveRemote:", e);
    }
  };

  // Efecto 1: Suscripción Realtime
  useEffect(() => {
    fetchRemote();

    const channel = supabase.channel("products_channel");
    
    channel
      .on("broadcast", { event: "products_updated" }, () => {
        console.log("🔄 Cambio detectado en otra pestaña. Bajando datos...");
        fetchRemote();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Efecto 2: Guardar cambios
  useEffect(() => {
    // Si acabamos de bajar datos de la nube, no los volvemos a subir inmediatamente
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    localStorage.setItem("magenta_products", JSON.stringify(products));
    
    const timeoutId = setTimeout(() => {
      saveRemote(products);
    }, 1000); 
      
    return () => clearTimeout(timeoutId);
  }, [products]);

  /* ========================================= */

  return (
    <ShopContext.Provider
      value={{
        products,
        collections,
        cart,
        isCartOpen,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        toggleCart,
        clearCart,
        addProduct,
        deleteProduct,
        updateProduct,
        syncProducts: fetchRemote
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within ShopProvider");
  return context;
};