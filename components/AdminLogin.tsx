import React, { useState } from 'react';
import { ArrowLeft, Mail, Lock, Eye, EyeOff } from 'lucide-react';

interface AdminLoginProps {
  onBack: () => void;
  onLogin: (email: string, password: string) => void;
  onForgotPassword: (email: string) => void;
  onRecoveryCode: () => void;
}

export function AdminLogin({ onBack, onLogin, onForgotPassword, onRecoveryCode }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="relative min-h-screen bg-black text-white flex items-center justify-center">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, #E91E8C 10px, #E91E8C 11px)',
        }}></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md px-6 mt-16">
        <div className="bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-lg p-10">
          {/* Back Button - Moved inside the card */}
          <button
            onClick={onBack}
            className="absolute top-6 left-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="uppercase tracking-wider text-sm">Volver al inicio</span>
          </button>

          {/* Logo/Title */}
          <div className="text-center mb-8 mt-12">
            <h1 className="text-3xl tracking-wider mb-2" style={{ fontFamily: 'serif' }}>
              MAGENTA
            </h1>
            <p className="text-gray-400 text-sm uppercase tracking-wider">
              Panel de Administración
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm uppercase tracking-wider text-gray-300 mb-2">
                Usuario
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="MagentaExclusive447"
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-12 pr-4 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-[#E91E8C] focus:ring-1 focus:ring-[#E91E8C] transition-colors"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-xs uppercase tracking-wider text-gray-300 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-12 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-[#E91E8C] focus:ring-1 focus:ring-[#E91E8C] transition-colors text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-white/10 bg-black/40 text-[#E91E8C] focus:ring-[#E91E8C] focus:ring-offset-0"
                />
                <span className="text-gray-400 group-hover:text-gray-300 transition-colors">
                  Recordarme
                </span>
              </label>
              <button
                type="button"
                onClick={() => onForgotPassword(email)}
                className="text-gray-400 hover:text-[#E91E8C] transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={onRecoveryCode}
                className="text-xs text-gray-400 hover:text-white"
              >
                Usar código de recuperación
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-[#E91E8C] hover:bg-[#d01a7d] text-white py-4 rounded-lg uppercase tracking-wider transition-colors shadow-lg shadow-[#E91E8C]/20"
            >
              Iniciar Sesión
            </button>

            
          </form>


        </div>
      </div>
    </div>
  );
}