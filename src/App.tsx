import { useState, useEffect } from 'react';
import './index.css';
import { SubmitComplaint } from './pages/SubmitComplaint';
import { AdminDashboard } from './pages/AdminDashboard';
import { Layout as LayoutIcon, LogOut, Lock } from 'lucide-react';
import { auth } from './firebase/config';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import type { User } from 'firebase/auth';

function App() {
  const [view, setView] = useState<'public' | 'admin'>('public');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAdminLogin = async () => {
    try {
      // For now, we allow anonymous login for simplicity, 
      // but in production we would use email/password or Google
      await signInAnonymously(auth);
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  const handleLogout = () => auth.signOut();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <nav className="border-b border-white/5 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <LayoutIcon className="text-white" size={24} />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">Système <span className="text-indigo-400">MGP</span></span>
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Mécanisme de Gestion des Plaintes TP</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView('public')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'public' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Déposer une plainte
            </button>
            <button 
              onClick={() => setView('admin')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${view === 'admin' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Dashboard Admin
            </button>
            {user && (
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
                title="Déconnexion"
              >
                <LogOut size={20} />
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 py-12">
        {view === 'admin' ? (
          user ? (
            <AdminDashboard />
          ) : (
            <div className="container flex items-center justify-center min-h-[50vh]">
              <div className="glass-card p-12 text-center max-w-sm">
                <div className="w-16 h-16 bg-indigo-500/10 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
                  <Lock size={32} />
                </div>
                <h2 className="text-2xl font-bold mb-2">Accès Restreint</h2>
                <p className="text-slate-400 mb-8 text-sm">
                  Veuillez vous authentifier pour accéder au tableau de bord administratif.
                </p>
                <button onClick={handleAdminLogin} className="button-primary w-full">
                  Se Connecter (Admin)
                </button>
              </div>
            </div>
          )
        ) : (
          <SubmitComplaint />
        )}
      </main>

      <footer className="border-t border-white/5 py-8 bg-black/20 mt-auto">
        <div className="container mx-auto px-6 text-center text-slate-600 text-[10px] font-medium uppercase tracking-widest">
          &copy; {new Date().getFullYear()} Système MGP - Plateforme de gestion des plaintes en travaux publics.
        </div>
      </footer>
    </div>
  );
}

export default App;
