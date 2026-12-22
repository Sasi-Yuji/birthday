import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import gsap from 'gsap';
import GlobalCanvas from './components/GlobalCanvas';
import SceneIntro from './components/SceneIntro';
import DoorTransition from './components/DoorTransition';

import img2 from './assets/img2.jpg';
import img3 from './assets/img3.jpg';
import img4 from './assets/img4.jpg';
import img8 from './assets/img8.jpg';
import img10 from './assets/img10.jpg';
import img11 from './assets/img11.jpg';
import img12 from './assets/img12.jpg';
import img13 from './assets/img13.jpg';

const SceneBalloons = lazy(() => import('./components/SceneBalloons'));
const SceneGiftRoom = lazy(() => import('./components/SceneGiftRoom'));
const SceneGiftCollection = lazy(() => import('./components/SceneGiftCollection'));
const SceneSurprise = lazy(() => import('./components/SceneSurprise'));
const ScenePasscode = lazy(() => import('./components/ScenePasscode'));
const SceneGallery = lazy(() => import('./components/SceneGallery'));
const SceneGalleryTunnel = lazy(() => import('./components/SceneGalleryTunnel'));
const SceneGallery3D = lazy(() => import('./components/SceneGallery3D'));
const SceneCake = lazy(() => import('./components/SceneCake'));
const ScenePuzzle = lazy(() => import('./components/ScenePuzzle'));
const SceneGift = lazy(() => import('./components/SceneGift'));
const SceneFinale = lazy(() => import('./components/SceneFinale'));

const SHARED_GALLERY_PHOTOS = [img2, img3, img4, img8, img10, img11, img12, img13];

const SCENES = [
  'intro',
  'balloons',
  'giftroom',
  'giftcollection',
  'surprise',
  'passcode',
  'gallery',
  'tunnel',
  'gallery3d',
  'cake',
  'puzzle',
  'gift',
  'finale'
];

function App() {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(() => {
    const saved = sessionStorage.getItem('birthday_scene_idx');
    return saved !== null ? parseInt(saved, 10) : 0;
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [effectMode, setEffectMode] = useState(() => {
    const saved = sessionStorage.getItem('birthday_scene_idx');
    const idx = saved !== null ? parseInt(saved, 10) : 0;
    return SCENES[idx] === 'finale' ? 'fireworks' : 'ambient';
  });

  useEffect(() => {
    sessionStorage.setItem('birthday_scene_idx', currentSceneIdx);
  }, [currentSceneIdx]);

  const shouldPreload = currentSceneIdx >= 1;

  // Silently preload shared gallery photos once the user starts the experience
  useEffect(() => {
    if (!shouldPreload) return;
    let cancelled = false;
    const preload = () => {
      if (cancelled) return;
      SHARED_GALLERY_PHOTOS.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };
    const timer = window.setTimeout(preload, 600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [shouldPreload]);

  const [showDoorTransition, setShowDoorTransition] = useState(false);
  const containerRef = useRef(null);

  const goToScene = (index, skipAnimation = false) => {
    if (isTransitioning || index < 0 || index >= SCENES.length) return;
    setIsTransitioning(true);

    // Cinematic Door Transition specifically from intro -> balloons (0 -> 1)
    if (currentSceneIdx === 0 && index === 1) {
      setShowDoorTransition(true);
      return;
    }

    if (skipAnimation) {
      setCurrentSceneIdx(index);
      setIsTransitioning(false);
      // Ensure styles are cleared for the next scene
      gsap.set('.scene-container', { clearProps: 'opacity,scale,filter' });
      if (SCENES[index] === 'finale') setEffectMode('fireworks');
      return;
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        setCurrentSceneIdx(index);
        setIsTransitioning(false);
        if (SCENES[index] === 'finale') setEffectMode('fireworks');
      }
    });

    const isCompact = window.innerWidth < 768;
    timeline.to('.scene-container.active', {
      opacity: 0,
      scale: isCompact ? 1.01 : 1.02,
      ...(isCompact ? {} : { filter: 'blur(10px)' }),
      duration: isCompact ? 0.55 : 1,
      ease: "power2.inOut"
    });
  };

  const handleDoorMiddleRevert = () => {
    setCurrentSceneIdx(1);
    // Initial state for the next scene behind the doors
    gsap.set('.scene-container', {
      opacity: 0.2,
      scale: 1.1,
      filter: 'blur(12px)'
    });

    // Smooth cinematic fade + zoom as doors open
    gsap.to('.scene-container', {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      duration: 3.5,
      delay: 0.2,
      ease: 'power2.out',
      clearProps: 'all'
    });
  };

  const handleDoorTransitionComplete = () => {
    setShowDoorTransition(false);
    setIsTransitioning(false);
  };

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const handleMouseMove = (e) => {
      if (isTransitioning) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;

      gsap.to('.scene-container.active .content-wrapper', {
        x: -x,
        y: -y,
        duration: 1,
        ease: "power2.out"
      });
      gsap.to('.ambient-aurora', {
        x: x * 2,
        y: y * 2,
        duration: 2,
        ease: "power2.out"
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isTransitioning]);

  return (
    <div
      className="relative mx-auto h-[100dvh] min-h-0 w-full max-w-[100vw] overflow-x-hidden overflow-y-hidden bg-[#050508] text-[#F9F6EE] font-montserrat select-none"
      ref={containerRef}
    >
      <DoorTransition
        isActive={showDoorTransition}
        onMiddleRevert={handleDoorMiddleRevert}
        onTransitionComplete={handleDoorTransitionComplete}
      />

      <GlobalCanvas
        effectMode={effectMode}
        paused={
          SCENES[currentSceneIdx] === 'balloons' ||
          SCENES[currentSceneIdx] === 'gallery' ||
          SCENES[currentSceneIdx] === 'tunnel' ||
          SCENES[currentSceneIdx] === 'passcode' ||
          SCENES[currentSceneIdx] === 'cake' ||
          SCENES[currentSceneIdx] === 'giftcollection'
        }
      />

      <Suspense fallback={null}>
        {SCENES.map((scene, idx) => (
          <section
            key={scene}
            className={`scene-container ${currentSceneIdx === idx ? 'active' : ''}`}
          >
            {currentSceneIdx === 0 && idx === 0 && <SceneIntro onStart={() => goToScene(1)} />}
            {currentSceneIdx === 1 && idx === 1 && <SceneBalloons onComplete={() => goToScene(2)} startTrigger={!showDoorTransition} />}
            {currentSceneIdx === 2 && idx === 2 && <SceneGiftRoom onComplete={() => goToScene(3, true)} />}
            {currentSceneIdx === 3 && idx === 3 && <SceneGiftCollection onComplete={() => goToScene(4)} />}
            {currentSceneIdx === 4 && idx === 4 && <SceneSurprise onComplete={() => goToScene(5)} />}
            {currentSceneIdx === 5 && idx === 5 && <ScenePasscode onComplete={() => goToScene(6)} />}
            {currentSceneIdx === 6 && idx === 6 && <SceneGallery onComplete={() => goToScene(7)} />}
            {currentSceneIdx === 7 && idx === 7 && <SceneGalleryTunnel onComplete={() => goToScene(8)} />}
            {currentSceneIdx === 8 && idx === 8 && <SceneGallery3D onComplete={() => goToScene(9)} />}
            {currentSceneIdx === 9 && idx === 9 && <SceneCake onComplete={() => goToScene(10)} />}
            {currentSceneIdx === 10 && idx === 10 && <ScenePuzzle onComplete={() => goToScene(11)} />}
            {currentSceneIdx === 11 && idx === 11 && <SceneGift onComplete={() => goToScene(12)} />}
            {currentSceneIdx === 12 && idx === 12 && <SceneFinale onRestart={() => goToScene(0, true)} />}
          </section>
        ))}
      </Suspense>
    </div>
  );
}

export default App;
