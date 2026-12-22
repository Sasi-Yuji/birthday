import { useEffect, useMemo, useState } from 'react';
import CylinderTunnelGallery from '@/components/ui/cylinder-tunnel-gallery';
import AudioSys from '../utils/AudioSystem';

import img2 from '../assets/img2.jpg';
import img3 from '../assets/img3.jpg';
import img4 from '../assets/img4.jpg';
import img8 from '../assets/img8.jpg';
import img10 from '../assets/img10.jpg';
import img11 from '../assets/img11.jpg';
import img12 from '../assets/img12.jpg';
import img13 from '../assets/img13.jpg';

const TUNNEL_IMAGES = [
  { src: img2, alt: 'Birthday memory 1' },
  { src: img3, alt: 'Birthday memory 2' },
  { src: img4, alt: 'Birthday memory 3' },
  { src: img8, alt: 'Birthday memory 4' },
  { src: img10, alt: 'Birthday memory 5' },
  { src: img11, alt: 'Birthday memory 6' },
  { src: img12, alt: 'Birthday memory 7' },
  { src: img13, alt: 'Birthday memory 8' },
];

const SceneGalleryTunnel = ({ onComplete }) => {
  const [showContinue, setShowContinue] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowContinue(true), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const images = useMemo(() => TUNNEL_IMAGES, []);

  return (
    <div
      className="relative overflow-hidden"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <CylinderTunnelGallery
        images={images}
        mode="auto"
        loop={false}
        height="100%"
        spin={0.9}
        diveDuration={13}
        style={{ height: '100%' }}
      />

      {/* Top floating header */}
      <div
        className="pointer-events-none absolute z-20 flex justify-center"
        style={{
          top: 0,
          left: 0,
          right: 0,
          paddingTop: isMobile
            ? 'max(1rem, env(safe-area-inset-top, 0px))'
            : 'clamp(1.25rem, 3.5vh, 2.25rem)',
          paddingLeft: '1rem',
          paddingRight: '1rem',
        }}
      >
        <div
          className="text-center"
          style={{
            padding: isMobile ? '0.65rem 1.25rem' : '0.8rem 2rem',
            borderRadius: '1.25rem',
            backgroundColor: 'rgba(10, 10, 16, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
            maxWidth: 'min(92vw, 34rem)',
          }}
        >
          <h1
            className="font-cinzel uppercase"
            style={{
              color: '#ffffff',
              fontSize: isMobile ? '1.15rem' : 'clamp(1.35rem, 2.4vw, 2rem)',
              letterSpacing: '0.12em',
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            Tunnel of Memories
          </h1>
          <p
            className="uppercase"
            style={{
              color: 'rgba(249, 246, 238, 0.8)',
              fontSize: isMobile ? '0.62rem' : '0.75rem',
              letterSpacing: isMobile ? '0.14em' : '0.2em',
              marginTop: '0.35rem',
              marginBottom: 0,
            }}
          >
            Hover or tap any memory &middot; Diving through time ✨
          </p>
        </div>
      </div>

      {/* Bottom continue CTA */}
      <div
        className="bottom-button-container"
        style={{
          zIndex: 30,
          bottom: isMobile
            ? 'clamp(2.5rem, 8vh, 4.5rem)'
            : 'clamp(3.25rem, 9.5vh, 5.5rem)',
        }}
      >
        {showContinue && (
          <button
            type="button"
            onClick={() => {
              AudioSys.playChime(1100);
              onComplete();
            }}
            className="btn-luxury animate-fade-up"
            style={{
              backgroundColor: 'rgba(10, 10, 16, 0.86)',
              borderColor: 'rgba(212, 175, 55, 0.72)',
              color: '#f9f6ee',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
            }}
          >
            Explore More &rarr;
          </button>
        )}
      </div>
    </div>
  );
};

export default SceneGalleryTunnel;
