import { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import AudioSys from '../utils/AudioSystem';
import Lanyard from './Lanyard';
import CurvedLoop from './CurvedLoop';
import { Counter } from './AnimatedCounter';
import BloomGestureGarden from './ui/bloom-gesture-garden';

const BALLOON_COLORS = [
  { bg: 'radial-gradient(circle at 30% 30%, #ff4579, #b0003a, #4a0018)', base: '#ff4579' },
  { bg: 'radial-gradient(circle at 30% 30%, #00f0ff, #007bb5, #002d4a)', base: '#00f0ff' },
  { bg: 'radial-gradient(circle at 30% 30%, #e0aaff, #7b2cbf, #240046)', base: '#e0aaff' },
  { bg: 'radial-gradient(circle at 30% 30%, #ffd700, #b8860b, #4a3600)', base: '#ffd700' }
];


function createRandomBalloon({ isMobile }) {
  const baseScale = isMobile ? 0.4 : 0.6;
  const randomRange = isMobile ? 0.4 : 0.7;

  return {
    id: Math.random().toString(36).substr(2, 9),
    colorObj: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
    sizeScale: baseScale + Math.random() * randomRange,
    startX: Math.random() * 90 + 5
  };
}

function createInitialBalloons() {
  if (typeof window === 'undefined') return [];

  const isMobile = window.innerWidth < 768;
  const initialCount = isMobile ? 4 : 6;
  return Array.from({ length: initialCount }).map(() => createRandomBalloon({ isMobile }));
}

const SceneBalloons = ({ onComplete, startTrigger = true }) => {
  const [balloons, setBalloons] = useState([]);
  const [hasPopped, setHasPopped] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const containerRef = useRef(null);
  const detailRowRef = useRef(null);

  useEffect(() => {
    if (!startTrigger) return;
    
    // Create initial balloons once the door is fully open
    setBalloons(createInitialBalloons());

    const spawnInterval = setInterval(() => {
      const isMobile = window.innerWidth < 768;
      const cap = isMobile ? 9 : 14;
      setBalloons(prev => [...prev.slice(-(cap - 1)), createRandomBalloon({ isMobile })]);
    }, 850);

    return () => clearInterval(spawnInterval);
  }, [startTrigger]);

  const handlePop = (id, e, color) => {
    AudioSys.playPop();
    if (window.createGlobalExplosion) {
      window.createGlobalExplosion(e.clientX, e.clientY, color, 40, true);
    }
    setBalloons(prev => prev.filter(b => b.id !== id));

    if (!hasPopped) {
      setHasPopped(true);
    }
  };

  useEffect(() => {
    if (!startTrigger) return;
    // Auto-appear button after 3 seconds for consistency
    const timer = setTimeout(() => setShowContinue(true), 3000);
    return () => clearTimeout(timer);
  }, [startTrigger]);

  return (
    <div
      className="scene-balloons-light"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100dvh',
        backgroundColor: '#f6f6f4',
        overflow: 'hidden',
        zIndex: 15,
      }}
    >
      <style>{`
        .scene-balloons-light .curved-loop-svg {
          fill: #1d1c1f !important;
          filter: none !important;
        }
        .scene-balloons-light .text-date-age {
          color: #1d1c1f !important;
          background: none !important;
          -webkit-text-fill-color: #1d1c1f !important;
          text-shadow: none !important;
          font-weight: 700 !important;
        }
        .scene-balloons-light .balloons-date-pill {
          background: rgba(246, 246, 244, 0.9);
          border: 1px solid rgba(29, 28, 31, 0.14);
          border-radius: 9999px;
          padding: 0.35rem 0.95rem;
          box-shadow: 0 6px 18px rgba(29, 28, 31, 0.08);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
        .scene-balloons-light .balloons-tap-hint {
          color: #1d1c1f !important;
          opacity: 0.88 !important;
          font-weight: 600 !important;
          background: rgba(246, 246, 244, 0.9);
          border: 1px solid rgba(29, 28, 31, 0.1);
          border-radius: 9999px;
          padding: 0.35rem 0.95rem;
        }
        .scene-balloons-light .btn-luxury-light {
          border: 1px solid rgba(29, 28, 31, 0.22);
          background: #1d1c1f;
          color: #f6f6f4;
          padding: 0.78rem 2rem;
          border-radius: 9999px;
          font-size: 0.76rem;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 10px 26px rgba(29, 28, 31, 0.14);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .scene-balloons-light .btn-luxury-light:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(29, 28, 31, 0.22);
        }
      `}</style>

      {/* Full-screen warm paper #f6f6f4 BloomGestureGarden with "Smriti" & butterflies */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        {startTrigger && (
          <BloomGestureGarden
            brand="Smriti"
            growDurationSec={5.2}
            butterflyCount={5}
            showControls={false}
            showHint={false}
            fullHeight={true}
            transparent={false}
            interactive={true}
            preserveBrand={true}
            wordYRatio={0.35}
          />
        )}
      </div>

      <div className="content-wrapper scene-balloons-root relative z-20 flex h-full min-h-0 w-full max-w-[100vw] flex-col items-center overflow-x-hidden pointer-events-none">
        <div className="balloons-marquee-wrap w-full max-w-[100vw]" style={{ pointerEvents: 'none' }}>
          <CurvedLoop marqueeText="HAPPY BIRTHDAY ✦ " speed={1.5} curveAmount={350} interactive={false} />
        </div>

        {/* Spacer for the centered floral "Smriti" wordmark */}
        <div
          className="balloons-name-block pointer-events-none"
          style={{
            height: 'clamp(120px, 24vh, 230px)',
            width: '100%',
            flexShrink: 0,
          }}
        />

        {/* Birthday Details — date + age */}
        <div
          ref={detailRowRef}
          className="balloons-detail-row relative z-[35] flex flex-row items-center justify-between gap-2 sm:gap-4"
        >
          <div className="balloons-date-col flex min-w-0 flex-1 justify-start text-date-age">
            <div className="balloons-date-text balloons-date-pill flex items-center">
              <Counter end={18} duration={4} className="px-0 w-auto" startTrigger={startTrigger} />
              <span className="mx-0.5 sm:mx-1 opacity-70 shrink-0">&bull;</span>
              <Counter end={7} duration={4} className="px-0 w-auto" startTrigger={startTrigger} />
              <span className="mx-0.5 sm:mx-1 opacity-70 shrink-0">&bull;</span>
              <Counter end={1996} duration={4} className="px-0 w-auto" startTrigger={startTrigger} />
            </div>
            <span className="ml-1.5 sm:ml-2 hidden sm:inline shrink-0" style={{ color: '#765293' }}>✦</span>
          </div>

          <div className="balloons-age-col flex shrink-0 justify-end text-date-age">
            <div className="balloons-date-text balloons-date-pill flex items-center">
              <Counter end={29} duration={4} className="px-0 w-auto" startTrigger={startTrigger} />
              <span className="ml-2 sm:ml-3 shrink-0">&nbsp;YEARS</span>
            </div>
          </div>
        </div>

        <div className="balloons-lanyard-block mt-4 sm:mt-52 md:mt-64 transform translate-y-[10px] sm:translate-y-[60px] md:translate-y-[80px]">
          <Lanyard />
        </div>
      </div>

      <div className="bottom-button-container bottom-button-container--balloons z-30">
        <p className="balloons-tap-hint subtitle-elegant">
          Tap the balloons to celebrate.
        </p>
        {showContinue && (
          <button
            onClick={onComplete}
            className="btn-luxury-light animate-fade-up"
          >
            Continue The Celebration
          </button>
        )}
      </div>
      <div className="balloon-stage z-25" ref={containerRef}>
        {balloons.map(balloon => (
          <Balloon
            key={balloon.id}
            {...balloon}
            onPop={(e) => handlePop(balloon.id, e, balloon.colorObj.base)}
          />
        ))}
      </div>
    </div>
  );
};

const Balloon = ({ colorObj, sizeScale, startX, onPop }) => {
  const ref = useRef(null);

  useEffect(() => {
    const floatDuration = 8 + Math.random() * 7;
    gsap.fromTo(ref.current,
      { y: 0 },
      {
        y: -window.innerHeight - 800,
        x: (Math.random() - 0.5) * 200,
        rotationZ: (Math.random() - 0.5) * 30,
        duration: floatDuration,
        ease: "none",
        onComplete: () => {
          // Optional: handle removal if needed, though React state handles it in this version
        }
      }
    );

    gsap.to(ref.current, {
      x: `+=${(Math.random() - 0.5) * 80}`,
      rotationZ: (Math.random() - 0.5) * 20,
      duration: Math.random() * 2 + 2,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut"
    });
  }, []);

  return (
    <div
      ref={ref}
      className="balloon-wrapper"
      style={{ left: `${startX}%`, bottom: '-250px', transform: `scale(${sizeScale})` }}
      onClick={onPop}
    >
      <div className="balloon-body" style={{ background: colorObj.bg }}>
        <div className="balloon-knot" style={{ borderBottomColor: colorObj.base }}></div>
      </div>
      <div className="balloon-string"></div>
    </div>
  );
};

export default SceneBalloons;
