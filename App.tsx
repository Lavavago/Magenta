import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { Admin } from './pages/Admin';
import { Checkout } from './pages/Checkout';
import { ResetPassword } from './pages/ResetPassword';
import { CodeRecovery } from './pages/CodeRecovery';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { MusicPlayer } from './components/MusicPlayer';
import { AiAssistant } from './components/AiAssistant';

// Preloader Component
const Preloader = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-dark-bg flex items-center justify-center transition-opacity duration-500">
      <div className="text-center animate-pulse-slow">
        <h1 className="text-5xl md:text-7xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-magenta via-white to-magenta tracking-widest">
          MAGENTA
        </h1>
      </div>
    </div>
  );
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppContent: React.FC = () => {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <CartDrawer />
      <MusicPlayer />
      <AiAssistant />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/code-recovery" element={<CodeRecovery />} />
        <Route path="/checkout" element={<Checkout />} />
      </Routes>
      <Footer />
    </>
  );
};

const App: React.FC = () => {
  return (
    <ShopProvider>
      <Router>
        <Preloader />
        <AppContent />
      </Router>
    </ShopProvider>
  );
};

export default App;