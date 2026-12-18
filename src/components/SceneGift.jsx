import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, Hand } from 'lucide-react';
import AudioSys from '../utils/AudioSystem';
import { GiftReveal } from '@/components/ui/fancy-gift-reveal';

const SceneGift = ({ onComplete }) => {
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));
  const [isOpen, setIsOpen] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [showContinue, setShowContinue] = useState(false);
  const hasCelebratedRef = useRef(false);

  useEffect(() => {
    const handleResize = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = viewport.w < 640;
  const isTablet = viewport.w >= 640 && viewport.w < 1024;
  const isShort = viewport.h < 720;
  const boxSize = isMobile
    ? isShort
      ? 115
      : 130
    : isTablet
      ? isShort
        ? 140
        : 155
      : isShort
        ? 140
        : 165;

  const handleOpen = () => {
    setShowHint(false);
    AudioSys.playChime(800);
    setTimeout(() => AudioSys.playChime(1200), 200);

    if (!hasCelebratedRef.current) {
      hasCelebratedRef.current = true;
      if (window.createGlobalExplosion) {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        window.createGlobalExplosion(cx, cy, '#e9d6ad', 75, true);
        setTimeout(() => window.createGlobalExplosion(cx, cy, '#ffd28a', 50), 220);
      }
      setTimeout(() => setShowContinue(true), 1700);
    }
  };

  return (
    <div
      className="relative flex h-full min-h-0 w-full max-w-[100vw] flex-col items-center justify-between overflow-x-hidden overflow-y-hidden bg-[#050508]"
      style={{
        paddingTop: isMobile ? '1rem' : '1.5rem',
        paddingBottom: isMobile ? '1rem' : '1.5rem',
      }}
    >
      {/* Cinematic dark theme preserved */}
      <div className="ambient-aurora opacity-40" />

      <div
        className="content-wrapper pointer-events-none relative z-20"
        style={{ paddingTop: isMobile ? '0.25rem' : '0.5rem' }}
      >
        <h1 className="title-cinematic font-cinzel drop-shadow-2xl" style={{ color: '#ffffff' }}>
          A Special Gift
        </h1>
        <p
          className="subtitle-elegant"
          style={{ marginTop: '0.35rem', color: 'rgba(255, 255, 255, 0.72)' }}
        >
          Because today is your day.
        </p>
      </div>

      <div
        className="relative flex w-full flex-1 flex-col items-center justify-center min-h-0 z-10"
        style={{ paddingBottom: isMobile ? '3.5rem' : '4.25rem' }}
      >
        <div
          className="relative flex items-center justify-center"
          style={{ marginTop: isMobile ? '2rem' : '2.5rem' }}
        >
          <AnimatePresence>
            {showHint && !isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute z-30 flex flex-col items-center whitespace-nowrap"
                style={{ bottom: `${Math.round(boxSize * 1.32)}px` }}
              >
                <div
                  style={{
                    padding: isMobile ? '0.5rem 1.15rem' : '0.6rem 1.35rem',
                    marginBottom: '0.45rem',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(18, 24, 38, 0.82)',
                    border: '1px solid rgba(233, 214, 173, 0.52)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
                  }}
                >
                  <span
                    className="flex items-center gap-2 uppercase"
                    style={{
                      color: '#f9f6ee',
                      fontSize: isMobile ? '0.78rem' : '0.88rem',
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                    }}
                  >
                    <Hand size={16} style={{ color: '#e9d6ad' }} /> Tap the gift to open
                  </span>
                </div>
                <motion.div
                  animate={{ y: [0, 7, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowDown size={24} style={{ color: '#e9d6ad' }} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <GiftReveal
            open={isOpen}
            onOpenChange={setIsOpen}
            onOpen={handleOpen}
            size={boxSize}
            color="#26324d"
            ribbonColor="#e9d6ad"
            glowColor="#ffd28a"
            label="Open your special gift"
          >
            <div
              className="relative text-center"
              style={{
                width: isMobile ? 'min(84vw, 18.5rem)' : '21.5rem',
                padding: isMobile ? '0.65rem' : '0.85rem',
                borderRadius: '1rem',
                backgroundColor: '#fdfaf5',
                color: '#27272a',
                border: '1px solid rgba(212, 175, 55, 0.6)',
                boxShadow: '0 24px 55px rgba(0, 0, 0, 0.65)',
              }}
            >
              <div
                className="relative overflow-hidden flex flex-col items-center justify-center text-center"
                style={{
                  padding: isMobile ? '0.9rem 0.85rem' : '1.15rem 1.2rem',
                  borderRadius: '0.75rem',
                  border: '1px dashed #d4af37',
                  fontFamily: 'Georgia, "Times New Roman", serif',
                }}
              >
                <div
                  className="pointer-events-none absolute"
                  style={{
                    top: '-1.25rem',
                    left: '-1.25rem',
                    width: '3.25rem',
                    height: '3.25rem',
                    borderRadius: '9999px',
                    border: '1px solid rgba(244, 114, 182, 0.35)',
                  }}
                />
                <div
                  className="pointer-events-none absolute"
                  style={{
                    bottom: '-1.25rem',
                    right: '-1.25rem',
                    width: '2.75rem',
                    height: '2.75rem',
                    borderRadius: '9999px',
                    border: '2px solid rgba(244, 114, 182, 0.35)',
                  }}
                />

                <span
                  className="uppercase"
                  style={{
                    color: '#9f1239',
                    fontSize: isMobile ? '0.65rem' : '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.18em',
                    marginBottom: '0.35rem',
                  }}
                >
                  For the best person
                </span>

                <h2
                  style={{
                    color: '#8b0000',
                    fontSize: isMobile ? '1.15rem' : '1.38rem',
                    fontWeight: 700,
                    lineHeight: 1.25,
                    marginBottom: '0.55rem',
                  }}
                >
                  You Are Amazing
                </h2>

                <p
                  style={{
                    color: '#27272a',
                    fontSize: isMobile ? '0.82rem' : '0.92rem',
                    lineHeight: 1.5,
                    marginBottom: '0.45rem',
                  }}
                >
                  Wishing you a year filled with elegance, joy, and endless success.
                </p>

                <p
                  style={{
                    color: '#3f3f46',
                    fontSize: isMobile ? '0.82rem' : '0.92rem',
                    lineHeight: 1.5,
                    marginBottom: '0.6rem',
                  }}
                >
                  May all your dreams come true.
                </p>

                <div
                  style={{
                    color: '#e11d48',
                    fontSize: isMobile ? '1.15rem' : '1.35rem',
                    lineHeight: 1,
                    marginBottom: '0.25rem',
                  }}
                >
                  ♥
                </div>

                <span
                  className="italic"
                  style={{
                    color: '#52525b',
                    fontSize: isMobile ? '0.72rem' : '0.78rem',
                  }}
                >
                  Always &amp; Forever
                </span>
              </div>
            </div>
          </GiftReveal>
        </div>
      </div>

      <div className="bottom-button-container">
        {showContinue && (
          <button
            onClick={onComplete}
            className="btn-luxury animate-fade-up shadow-xl"
          >
            Continue To Finale
          </button>
        )}
      </div>
    </div>
  );
};

export default SceneGift;
