import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Trash2, CheckCircle } from 'lucide-react';

interface VoiceRecorderProps {
  onAudioBlob: (blob: Blob | null) => void;
}

export const VoiceRecorder = ({ onAudioBlob }: VoiceRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onAudioBlob(audioBlob);
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setAudioUrl(null);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Accès au microphone refusé.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const deleteRecording = () => {
    setAudioUrl(null);
    onAudioBlob(null);
    setDuration(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="glass-card p-6 flex flex-col items-center gap-4">
      <div className="text-sm font-medium text-slate-400 uppercase tracking-widest">
        {isRecording ? 'Enregistrement en cours...' : audioUrl ? 'Prêt pour l\'envoi' : 'Message Vocal'}
      </div>

      <div className="flex items-center gap-6">
        {!isRecording && !audioUrl && (
          <button
            type="button"
            onClick={startRecording}
            className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center hover:bg-rose-500/30 transition-all border border-rose-500/20 shadow-lg shadow-rose-500/10"
          >
            <Mic size={32} />
          </button>
        )}

        {isRecording && (
          <>
            <div className="text-3xl font-bold font-mono text-rose-500 animate-pulse">
              {formatTime(duration)}
            </div>
            <button
              type="button"
              onClick={stopRecording}
              className="w-16 h-16 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center hover:bg-white transition-all shadow-xl"
            >
              <Square size={24} fill="currentColor" />
            </button>
          </>
        )}

        {audioUrl && (
          <div className="flex items-center gap-4 animate-fadeIn">
            <audio src={audioUrl} controls className="h-10" />
            <button
              type="button"
              onClick={deleteRecording}
              className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
              title="Supprimer"
            >
              <Trash2 size={20} />
            </button>
            <div className="p-2 text-emerald-400 flex items-center gap-2">
              <CheckCircle size={20} />
              <span className="text-xs font-bold uppercase tracking-wider">Capturé</span>
            </div>
          </div>
        )}
      </div>

      {!isRecording && !audioUrl && (
        <p className="text-xs text-slate-500 text-center max-w-[200px]">
          Appuyez sur le micro pour commencer votre enregistrement vocal.
        </p>
      )}
    </div>
  );
};
