import React, { useState } from 'react';
import { supabase } from '../context/ShopContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

export const CodeRecovery: React.FC = () => {
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const navigate = useNavigate();

  const sha256Hex = async (input: string) => {
    const data = new TextEncoder().encode(input);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const submit = async () => {
    if (!username.trim() || !code.trim() || !newPassword.trim()) return;
    setLoading(true);
    try {
      const codeHash = await sha256Hex(code.trim());
      const pwdHash = await sha256Hex(newPassword.trim());
      const { data, error } = await supabase
        .from('admin_credentials')
        .update({ password_hash: pwdHash })
        .match({ username: username.trim(), recovery_code_hash: codeHash })
        .select('username')
        .single();
      if (error || !data?.username) {
        alert('Usuario o código inválido');
        return;
      }
      alert('Contraseña actualizada');
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="bg-dark-surface border border-white/10 rounded-xl p-6 w-full max-w-md">
        <h1 className="text-2xl font-serif mb-4">Recuperación por código</h1>
        <p className="text-text-muted mb-4">Ingresa tu usuario y código secreto para cambiar la contraseña.</p>
        <input
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Usuario "
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white mb-2"
        />
        <input
          type="text"
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="Código de recuperación"
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white mb-2"
        />
        <div className="relative mb-4">
          <input
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Nueva contraseña"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white"
          />
          <button
            type="button"
            onClick={() => setShowNewPassword(!showNewPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
          >
            {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <button
          onClick={submit}
          disabled={loading || !username.trim() || !code.trim() || !newPassword.trim()}
          className="w-full bg-magenta hover:bg-magenta-dark text-white py-3 rounded-lg"
        >
          Cambiar contraseña
        </button>
      </div>
    </div>
  );
};