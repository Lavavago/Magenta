import React from 'react';
import { SOCIALS, CONTACT } from '../constants';
import { MapPin, Phone, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-surface border-t border-white/5 pt-16 pb-8 text-sm">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-3xl font-serif text-white">MAGENTA</h3>
            <p className="text-text-muted leading-relaxed">
              Bodys finos. Presencia que se nota.<br/>
              Moda exclusiva para mujeres que brillan con luz propia.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-serif text-lg mb-6 text-magenta">Explora</h4>
            <ul className="space-y-3 text-text-muted">
              <li><Link to="/shop" className="hover:text-white transition-colors">Colección</Link></li>
              <li><a href="#experience" className="hover:text-white transition-colors">Experiencia Boutique</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contacto</a></li>
              <li><Link to="/admin" className="hover:text-white transition-colors text-xs opacity-50">Admin</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg mb-6 text-magenta">Visítanos</h4>
            <ul className="space-y-4 text-text-muted">
              <li className="flex gap-3">
                <MapPin className="text-magenta shrink-0" size={18} />
                <span>{CONTACT.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="text-magenta shrink-0" size={18} />
                <span>{CONTACT.phoneDisplay}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="text-magenta shrink-0" size={18} />
                <span>Lun - Sab: 10:00 AM - 7:00 PM</span>
              </li>
            </ul>
          </div>

          {/* Map (Simplified) */}
          <div className="h-48 bg-dark-card rounded-lg overflow-hidden relative grayscale hover:grayscale-0 transition-all duration-500">
             <iframe 
               src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3976.992688463943!2d-75.6664!3d4.5389!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNMKwMzInMjAuMCJOIDc1wrAzOSc1OS4wIlc!5e0!3m2!1sen!2sco!4v1600000000000!5m2!1sen!2sco" 
               width="100%" 
               height="100%" 
               style={{border:0}} 
               allowFullScreen 
               loading="lazy"
               title="Magenta Location"
             ></iframe>
          </div>

        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-text-muted text-xs">
          <p>&copy; {new Date().getFullYear()} MAGENTA. Todos los derechos reservados.</p>
          <div className="flex gap-6">
            <a href={SOCIALS.instagram} className="hover:text-magenta">Instagram</a>
            <a href={SOCIALS.facebook} className="hover:text-magenta">Facebook</a>
            <a href={SOCIALS.tiktok} className="hover:text-magenta">TikTok</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
