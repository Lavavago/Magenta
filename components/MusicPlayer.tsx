import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';

export const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Royalty-free lounge/ambient track URL
  const MUSIC_URL = "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3"; 

  useEffect(() => {
    // Attempt auto-play with low volume/muted to comply with browser policies
    if (audioRef.current) {
        audioRef.current.volume = 0.4;
    }
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log("Audio play failed:", e));
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 flex items-center gap-2 group">
      <audio 
        ref={audioRef} 
        src={MUSIC_URL} 
        loop 
      />
      
      <div className="bg-dark-surface/80 backdrop-blur border border-white/10 rounded-full p-2 flex items-center gap-2 shadow-lg transition-all duration-300 hover:border-magenta/50">
        <button 
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white hover:text-magenta transition-colors"
          title={isPlaying ? "Pausar música" : "Reproducir música"}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-1" />}
        </button>

        {isPlaying && (
          <div className="hidden md:flex gap-1 h-4 items-end mx-2">
            <span className="w-1 bg-magenta animate-[pulse_1s_ease-in-out_infinite] h-full"></span>
            <span className="w-1 bg-magenta animate-[pulse_1.2s_ease-in-out_infinite] h-3"></span>
            <span className="w-1 bg-magenta animate-[pulse_0.8s_ease-in-out_infinite] h-4"></span>
          </div>
        )}

        <button 
          onClick={toggleMute}
          className="text-text-muted hover:text-white transition-colors px-2"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
    </div>
  );
};