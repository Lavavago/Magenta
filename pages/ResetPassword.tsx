import React, { useEffect, useState } from 'react';
import { supabase } from '../context/ShopContext';
import { useNavigate } from 'react-router-dom';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true);
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const submit = async () => {
    if (!password) return;
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      alert('No se pudo actualizar la contraseña');
      return;
    }
    alert('Contraseña actualizada');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="bg-dark-surface border border-white/10 rounded-xl p-6 w-full max-w-md">
        <h1 className="text-2xl font-serif mb-4">Recuperar contraseña</h1>
        {!ready ? (
          <p className="text-text-muted">Abre el enlace de tu correo para continuar.</p>
        ) : (
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Nueva contraseña"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white"
            />
            <button
              onClick={submit}
              disabled={loading || !password}
              className="w-full bg-magenta hover:bg-magenta-dark text-white py-3 rounded-lg"
            >
              Cambiar contraseña
            </button>
          </div>
        )}
      </div>
    </div>
  );
};