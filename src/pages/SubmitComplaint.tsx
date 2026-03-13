import { useState } from 'react';
import { db, storage } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { VoiceRecorder } from '../components/VoiceRecorder';
import type { ComplaintType } from '../types';
import { Send, AlertTriangle, ShieldCheck, HardHat } from 'lucide-react';

const PROJECTS = [
  { id: 'p1', name: 'Réhabilitation Route RN1', location: 'Section A-B' },
  { id: 'p2', name: 'Construction Pont de la Paix', location: 'Fleuve Central' },
  { id: 'p3', name: 'Aménagement voiries urbaines', location: 'Zone Nord' },
];

export const SubmitComplaint = () => {
  const [projectId, setProjectId] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ComplaintType>('ORDINARY');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !description) return;

    setIsSubmitting(true);
    try {
      let voiceUrl = '';
      if (audioBlob) {
        const audioRef = ref(storage, `recordings/${Date.now()}.webm`);
        await uploadBytes(audioRef, audioBlob);
        voiceUrl = await getDownloadURL(audioRef);
      }

      const docRef = await addDoc(collection(db, 'complaints'), {
        projectId,
        location,
        category,
        title: title || (category === 'VBG' ? 'Signalement VBG' : 'Nouvelle Plainte'),
        description,
        voiceUrl,
        contactInfo,
        status: 'RECEIVED',
        severity: category === 'VBG' ? 'HIGH' : 'MEDIUM',
        isSensitive: category === 'VBG',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTrackingId(docRef.id);
      setSubmitted(true);
    } catch (err) {
      console.error("Submission error:", err);
      alert("Erreur lors de l'envoi. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="container min-h-[60vh] flex items-center justify-center">
        <div className="glass-card p-12 text-center max-w-md animate-fadeIn">
          <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={48} />
          </div>
          <h2 className="text-2xl font-bold mb-4">Merci pour votre signalement</h2>
          <p className="text-slate-400 mb-4">
            Votre plainte a été enregistrée avec succès. Nos équipes vont l'étudier en toute confidentialité.
          </p>
          
          <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-4 mb-8">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Votre N° de Suivi</p>
            <p className="text-2xl font-mono text-indigo-400 font-bold tracking-tighter">
              {trackingId.slice(-8).toUpperCase()}
            </p>
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="button-primary w-full"
          >
            Faire un autre signalement
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container animate-fadeIn">
      <div className="max-w-2xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold gradient-text mb-4">Mécanisme de Gestion des Plaintes (MGP)</h1>
          <p className="text-slate-400">Soumettez votre préoccupation ou signalez un abus lié aux travaux publics.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8 pb-20">
          <div className="glass-card p-8 space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 border-b border-white/5 pb-4">
              <AlertTriangle size={20} className="text-amber-400" /> Informations Générales
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Projet Concerné *</label>
                <select 
                  className="input-field"
                  required
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                >
                  <option value="">Sélectionnez un projet</option>
                  {PROJECTS.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Localisation (Village/Quartier)</label>
                <input 
                  className="input-field"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Ex: Village de Kandi"
                />
              </div>
            </div>

            <div>
              <label className="label">Catégorie de la Plainte</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setCategory('ORDINARY')}
                  className={`p-4 rounded-xl border text-sm flex flex-col items-center gap-2 transition-all ${category === 'ORDINARY' ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                >
                  <span>📝</span> Plainte Ordinaire
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('VBG')}
                  className={`p-4 rounded-xl border text-sm flex flex-col items-center gap-2 transition-all ${category === 'VBG' ? 'bg-rose-500/20 border-rose-500 text-rose-400' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                >
                  <ShieldCheck size={20} /> Violences (VBG)
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('WORKER')}
                  className={`p-4 rounded-xl border text-sm flex flex-col items-center gap-2 transition-all ${category === 'WORKER' ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                >
                  <HardHat size={20} /> Employé / Salaires
                </button>
              </div>
            </div>

            {category === 'VBG' && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-3 text-sm text-rose-200">
                <ShieldCheck size={24} className="shrink-0" />
                <p>
                  <strong>Confidentialité Renforcée :</strong> Les signalements VBG sont traités avec une discrétion absolue. Seuls les agents spécialisés y ont accès. Vous pouvez rester anonyme.
                </p>
              </div>
            )}
          </div>

          <div className="glass-card p-8 space-y-6">
            <div className="space-y-4">
              <div>
                <label className="label">Titre de la plainte *</label>
                <input 
                  className="input-field"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Ex: Problème de poussière Excessives"
                />
              </div>

              <VoiceRecorder onAudioBlob={setAudioBlob} />
            </div>

            <div>
              <label className="label">Description Textuelle *</label>
              <textarea 
                className="input-field h-32"
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Décrivez les faits..."
              />
            </div>

            <div>
              <label className="label">Contact (Optionnel - Pour suivi)</label>
              <input 
                className="input-field"
                value={contactInfo}
                onChange={e => setContactInfo(e.target.value)}
                placeholder="Téléphone ou Email"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting || !projectId || !description}
            className="button-primary w-full py-4 text-lg shadow-2xl shadow-indigo-500/20"
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={20} /> Envoyer le Signalement
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
