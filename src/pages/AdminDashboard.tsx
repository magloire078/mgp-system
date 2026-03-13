import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, Timestamp } from 'firebase/firestore';
import type { Complaint, ComplaintStatus, ComplaintNote } from '../types';
import { 
  Filter, 
  Search, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ChevronRight, 
  Volume2, 
  User, 
  ShieldAlert,
  HardHat,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_CONFIG: Record<ComplaintStatus, { label: string, color: string, icon: React.ElementType }> = {
  RECEIVED: { label: 'Reçu', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: Clock },
  IN_REVIEW: { label: 'En revue', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: Search },
  IN_PROGRESS: { label: 'En cours', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', icon: Filter },
  RESOLVED: { label: 'Résolu', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle },
  CLOSED: { label: 'Fermé', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20', icon: AlertCircle },
};

export const AdminDashboard = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'VBG' | 'ORDINARY' | 'WORKER'>('ALL');
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint));
      setComplaints(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const updateStatus = async (id: string, newStatus: ComplaintStatus) => {
    try {
      await updateDoc(doc(db, 'complaints', id), {
        status: newStatus,
        updatedAt: Timestamp.now()
      });
      if (selectedComplaint?.id === id) {
        setSelectedComplaint(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const addNote = async () => {
    if (!selectedComplaint?.id || !newNote.trim()) return;
    
    setIsAddingNote(true);
    try {
      const note: ComplaintNote = {
        authorId: 'admin', // In real app, get from auth
        authorName: 'Administration',
        text: newNote.trim(),
        createdAt: Timestamp.now()
      };

      const updatedNotes = [...(selectedComplaint.notes || []), note];
      
      await updateDoc(doc(db, 'complaints', selectedComplaint.id), {
        notes: updatedNotes,
        updatedAt: Timestamp.now()
      });

      setNewNote('');
      setSelectedComplaint(prev => prev ? { ...prev, notes: updatedNotes } : null);
    } catch (err) {
      console.error("Error adding note:", err);
    } finally {
      setIsAddingNote(false);
    }
  };

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'ALL') return true;
    return c.category === filter;
  });

  return (
    <div className="container animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Tableau de Bord Administratif</h1>
          <p className="text-slate-400 text-sm">Gestion et suivi des signalements (Mécanisme de Gestion des Plaintes).</p>
        </div>

        <div className="flex bg-black/20 p-1 rounded-xl border border-white/5 self-stretch md:self-auto">
          {(['ALL', 'ORDINARY', 'VBG', 'WORKER'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              {f === 'ALL' ? 'Tous' : f === 'VBG' ? 'VBG' : f === 'WORKER' ? 'Emploi' : 'Ordinaire'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* List Column */}
        <div className="lg:col-span-5 space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          {loading ? (
            <div className="py-20 text-center text-slate-500">Chargement...</div>
          ) : filteredComplaints.length === 0 ? (
            <div className="glass-card p-12 text-center text-slate-500 italic">Aucune plainte trouvée.</div>
          ) : (
            filteredComplaints.map(complaint => (
              <motion.div
                layoutId={complaint.id}
                key={complaint.id}
                onClick={() => setSelectedComplaint(complaint)}
                className={`glass-card p-4 cursor-pointer transition-all border-l-4 ${selectedComplaint?.id === complaint.id ? 'border-primary ring-1 ring-primary/20' : 'border-transparent hover:border-white/20'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {complaint.category === 'VBG' ? (
                      <span className="p-1 px-2 rounded bg-rose-500/10 text-rose-500 text-[10px] font-bold border border-rose-500/20 flex items-center gap-1">
                        <ShieldAlert size={10} /> SENSIBLE
                      </span>
                    ) : complaint.category === 'WORKER' ? (
                      <span className="p-1 px-2 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold border border-amber-500/20 flex items-center gap-1">
                        <HardHat size={10} /> EMPLOI
                      </span>
                    ) : (
                      <span className="p-1 px-2 rounded bg-slate-500/10 text-slate-400 text-[10px] font-bold border border-white/5">
                        ORDINAIRE
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_CONFIG[complaint.status].color}`}>
                      {STATUS_CONFIG[complaint.status].label}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {complaint.createdAt ? (complaint.createdAt as any).toDate?.().toLocaleDateString() : 'Aujourd\'hui'}
                  </span>
                </div>
                <h3 className="font-semibold text-sm mb-1 truncate">{complaint.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{complaint.description}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1"><Filter size={10} /> {complaint.location || 'N/A'}</span>
                    {complaint.voiceUrl && <span className="flex items-center gap-1 text-indigo-400"><Volume2 size={10} /> Audio inclus</span>}
                  </div>
                  <ChevronRight size={14} className={selectedComplaint?.id === complaint.id ? 'text-primary' : ''} />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Detail Column */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {selectedComplaint ? (
              <motion.div
                key={selectedComplaint.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glass-card p-8 h-full flex flex-col"
              >
                <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">{selectedComplaint.title}</h2>
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={14} /> {selectedComplaint.createdAt ? (selectedComplaint.createdAt as any).toDate?.().toLocaleString() : ''}</span>
                      <span className="flex items-center gap-1"><Filter size={14} /> {selectedComplaint.location}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <select
                      value={selectedComplaint.status}
                      onChange={(e) => updateStatus(selectedComplaint.id!, e.target.value as ComplaintStatus)}
                      className="bg-black/20 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none focus:border-primary transition-all"
                    >
                      {Object.entries(STATUS_CONFIG).map(([key, value]) => (
                        <option key={key} value={key} className="bg-slate-800">{value.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex-1 space-y-8 overflow-y-auto pr-4 custom-scrollbar">
                  <section>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <MessageSquare size={14} /> Description
                    </h4>
                    <p className="text-slate-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                      {selectedComplaint.description}
                    </p>
                  </section>

                  {selectedComplaint.voiceUrl && (
                    <section>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Volume2 size={14} /> Enregistrement Vocal
                      </h4>
                      <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10 flex items-center justify-center">
                        <audio src={selectedComplaint.voiceUrl} controls className="w-full max-w-md" />
                      </div>
                    </section>
                  )}

                  <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <User size={14} /> Signalé par
                      </h4>
                      <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-sm">
                        {selectedComplaint.contactInfo || 'Anonyme'}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <AlertCircle size={14} /> Niveau d'Urgence
                      </h4>
                      <div className={`p-3 rounded-lg border text-sm font-bold inline-block px-6 ${
                        selectedComplaint.severity === 'CRITICAL' || selectedComplaint.severity === 'HIGH' 
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                        : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                      }`}>
                        {selectedComplaint.severity === 'CRITICAL' ? 'CRITIQUE' : 
                         selectedComplaint.severity === 'HIGH' ? 'HAUTE' : 
                         selectedComplaint.severity === 'MEDIUM' ? 'MOYENNE' : 'BASSE'}
                      </div>
                    </div>
                  </section>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <MessageSquare size={14} /> Suivi et Commentaires
                  </h4>
                  
                  <div className="space-y-4 mb-6 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {selectedComplaint.notes && selectedComplaint.notes.length > 0 ? (
                      selectedComplaint.notes.map((note, idx) => (
                        <div key={idx} className="bg-white/5 p-3 rounded-lg border border-white/5 text-xs">
                          <div className="flex justify-between mb-1">
                            <span className="font-bold text-indigo-400">{note.authorName}</span>
                            <span className="text-slate-500">{(note.createdAt as any).toDate?.().toLocaleString() || new Date(note.createdAt as any).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-300">{note.text}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 text-xs italic">Aucun commentaire pour le moment.</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Ajouter une note de suivi..."
                      className="input-field flex-1 py-2 text-sm"
                      onKeyPress={(e) => e.key === 'Enter' && addNote()}
                    />
                    <button 
                      onClick={addNote}
                      disabled={isAddingNote || !newNote.trim()}
                      className="button-primary px-4 py-2"
                    >
                      {isAddingNote ? '...' : 'Ajouter'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card h-full flex flex-col items-center justify-center text-center p-12 text-slate-500 animate-pulse">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <ChevronRight size={40} className="rotate-90 opacity-20" />
                </div>
                <h3 className="text-xl font-bold mb-2">Sélectionnez une plainte</h3>
                <p className="text-sm max-w-xs">Cliquez sur un élément de la liste pour voir les détails et écouter l'audio.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
