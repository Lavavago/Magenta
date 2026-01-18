import React, { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, Facebook, Instagram } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { SOCIALS } from '../constants';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { cart, toggleCart, syncProducts } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', path: '/', type: 'route' },
    { name: 'Colección', path: '/shop', type: 'route' },
    { name: 'Experiencia', path: 'experience', type: 'scroll' },
    { name: 'Contacto', path: 'contact', type: 'scroll' },
  ];

  const handleNavClick = (e: React.MouseEvent, link: { path: string, type: string }) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (link.type === 'scroll') {
      if (location.pathname !== '/') {
        navigate('/');
        // Wait for navigation to complete then scroll
        setTimeout(() => {
          const element = document.getElementById(link.path);
          if (element) element.scrollIntoView({ behavior: 'smooth' });
        }, 500);
      } else {
        const element = document.getElementById(link.path);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(link.path);
      window.scrollTo(0, 0);
    }
  };

  const SocialIcon = ({ type }: { type: 'fb' | 'ig' | 'tt' }) => {
     if (type === 'fb') return <Facebook className="w-5 h-5 hover:text-magenta transition-colors" />;
     if (type === 'ig') return <Instagram className="w-5 h-5 hover:text-magenta transition-colors" />;
     return <span className="text-xs font-bold hover:text-magenta transition-colors">TT</span>;
  };

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-dark-bg/95 backdrop-blur-md shadow-lg py-4' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        {/* Mobile Menu Button */}
        <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>

        {/* Logo */}
        <Link to="/" className="text-2xl md:text-3xl font-serif text-white tracking-widest relative group">
          MAGENTA
          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-magenta transition-all group-hover:w-full"></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
             <a
               key={link.name}
               href={link.type === 'route' ? `#${link.path}` : `#${link.path}`} 
               onClick={(e) => handleNavClick(e, link)}
               className="text-sm uppercase tracking-widest hover:text-magenta transition-colors cursor-pointer"
             >
               {link.name}
             </a>
          ))}
        </div>

        {/* Icons */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex space-x-3 border-r border-white/20 pr-4">
            <a href={SOCIALS.facebook} target="_blank" rel="noreferrer"><SocialIcon type="fb" /></a>
            <a href={SOCIALS.instagram} target="_blank" rel="noreferrer"><SocialIcon type="ig" /></a>
            <a href={SOCIALS.tiktok} target="_blank" rel="noreferrer"><SocialIcon type="tt" /></a>
          </div>
          <button onClick={syncProducts} className="hidden md:block text-xs uppercase tracking-widest text-gray-400 hover:text-magenta transition-colors">Sincronizar</button>
          
          <button onClick={toggleCart} className="relative group">
            <ShoppingBag className="w-6 h-6 text-white group-hover:text-magenta transition-colors" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-magenta text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-dark-surface border-t border-white/10 flex flex-col p-6 space-y-4 md:hidden animate-fade-in shadow-2xl">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href="#"
              onClick={(e) => handleNavClick(e, link)}
              className="text-lg font-serif uppercase tracking-widest cursor-pointer"
            >
              {link.name}
            </a>
          ))}
          <div className="flex space-x-4 pt-4 border-t border-white/10">
            <a href={SOCIALS.facebook} target="_blank" rel="noreferrer" className="text-white">Face</a>
            <a href={SOCIALS.instagram} target="_blank" rel="noreferrer" className="text-white">Insta</a>
            <a href={SOCIALS.tiktok} target="_blank" rel="noreferrer" className="text-white">TikTok</a>
          </div>
        </div>
      )}
    </nav>
  );
};