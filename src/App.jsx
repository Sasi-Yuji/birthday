import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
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
import teddy1 from './assets/teddy1.png';
import teddy3 from './assets/teddy3.png';
import teddy4 from './assets/teddy4.png';

const loadBalloons = () => import('./components/SceneBalloons');
const loadGiftRoom = () => import('./components/SceneGiftRoom');
const loadGiftCollection = () => import('./components/SceneGiftCollection');
const loadSurprise = () => import('./components/SceneSurprise');
const loadPasscode = () => import('./components/ScenePasscode');
const loadGallery = () => import('./components/SceneGallery');
const loadTunnel = () => import('./components/SceneGalleryTunnel');
const loadGallery3D = () => import('./components/SceneGallery3D');
const loadCake = () => import('./components/SceneCake');
const loadPuzzle = () => import('./components/ScenePuzzle');
const loadGift = () => import('./components/SceneGift');
const loadFinale = () => import('./components/SceneFinale');

const SceneBalloons = lazy(loadBalloons);
const SceneGiftRoom = lazy(loadGiftRoom);
const SceneGiftCollection = lazy(loadGiftCollection);
const SceneSurprise = lazy(loadSurprise);
const ScenePasscode = lazy(loadPasscode);
const SceneGallery = lazy(loadGallery);
const SceneGalleryTunnel = lazy(loadTunnel);
const SceneGallery3D = lazy(loadGallery3D);
const SceneCake = lazy(loadCake);
const ScenePuzzle = lazy(loadPuzzle);
const SceneGift = lazy(loadGift);
const SceneFinale = lazy(loadFinale);

const SCENE_LOADERS = [
  null,
  loadBalloons,
  loadGiftRoom,
  loadGiftCollection,
  loadSurprise,
  loadPasscode,
  loadGallery,
  loadTunnel,
  loadGallery3D,
  loadCake,
  loadPuzzle,
  loadGift,
  loadFinale,
];

const SHARED_GALLERY_PHOTOS = [img2, img3, img4, img8, img10, img11, img12, img13, teddy1, teddy3, teddy4];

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
    // Guarantee the newly active scene is never left faded/blurred from a prior transition
    gsap.set('.scene-container', { clearProps: 'opacity,scale,filter' });
    // Prefetch the next 2 scene chunks so "Next" opens immediately
    SCENE_LOADERS[currentSceneIdx + 1]?.().catch(() => {});
    SCENE_LOADERS[currentSceneIdx + 2]?.().catch(() => {});
  }, [currentSceneIdx]);

  // Silently preload shared photos right after mount
  useEffect(() => {
    let cancelled = false;
    const preload = () => {
      if (cancelled) return;
      SHARED_GALLERY_PHOTOS.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };
    const timer = window.setTimeout(preload, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const [showDoorTransition, setShowDoorTransition] = useState(false);
  const containerRef = useRef(null);
  const transitionSafetyRef = useRef(null);

  const goToScene = useCallback((index, skipAnimation = false) => {
    if (isTransitioning || index < 0 || index >= SCENES.length) return;
    setIsTransitioning(true);
    window.clearTimeout(transitionSafetyRef.current);

    // Cinematic Door Transition specifically from intro -> balloons (0 -> 1)
    if (currentSceneIdx === 0 && index === 1) {
      setShowDoorTransition(true);
      transitionSafetyRef.current = window.setTimeout(() => {
        setShowDoorTransition(false);
        setCurrentSceneIdx(1);
        setIsTransitioning(false);
      }, 6000);
      return;
    }

    if (skipAnimation) {
      setCurrentSceneIdx(index);
      setIsTransitioning(false);
      gsap.set('.scene-container', { clearProps: 'opacity,scale,filter' });
      if (SCENES[index] === 'finale') setEffectMode('fireworks');
      return;
    }

    const activeEl = document.querySelector('.scene-container.active');
    if (!activeEl) {
      setCurrentSceneIdx(index);
      setIsTransitioning(false);
      if (SCENES[index] === 'finale') setEffectMode('fireworks');
      return;
    }

    const isCompact = window.innerWidth < 768;
    const finish = () => {
      window.clearTimeout(transitionSafetyRef.current);
      setCurrentSceneIdx(index);
      setIsTransitioning(false);
      if (SCENES[index] === 'finale') setEffectMode('fireworks');
    };

    transitionSafetyRef.current = window.setTimeout(finish, isCompact ? 800 : 1200);

    const timeline = gsap.timeline({ onComplete: finish });
    timeline.to(activeEl, {
      opacity: 0,
      scale: isCompact ? 1.01 : 1.02,
      ...(isCompact ? {} : { filter: 'blur(10px)' }),
      duration: isCompact ? 0.45 : 0.85,
      ease: "power2.inOut"
    });
  }, [currentSceneIdx, isTransitioning]);

  const handleDoorMiddleRevert = useCallback(() => {
    setCurrentSceneIdx(1);
    const isCompact = window.innerWidth < 768;
    gsap.set('.scene-container', {
      opacity: 0.2,
      scale: 1.06,
      ...(isCompact ? {} : { filter: 'blur(12px)' })
    });

    gsap.to('.scene-container', {
      opacity: 1,
      scale: 1,
      ...(isCompact ? {} : { filter: 'blur(0px)' }),
      duration: isCompact ? 1.8 : 3.0,
      delay: 0.15,
      ease: 'power2.out',
      clearProps: 'all'
    });
  }, []);

  const handleDoorTransitionComplete = useCallback(() => {
    window.clearTimeout(transitionSafetyRef.current);
    setShowDoorTransition(false);
    setIsTransitioning(false);
  }, []);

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

      <Suspense
        fallback={
          <div className="fixed inset-0 z-10 flex items-center justify-center bg-[#050508] text-xs uppercase tracking-[0.25em] text-white/60">
            Loading…
          </div>
        }
      >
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
