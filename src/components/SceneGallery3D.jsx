import { useEffect, useState } from 'react';
import ElevatorDoorsGallery from '@/components/ui/elevator-doors-gallery';
import MagicCalendar from '@/components/ui/magic-calendar';
import AudioSys from '../utils/AudioSystem';

import img2 from '../assets/img2.jpg';
import img3 from '../assets/img3.jpg';
import img4 from '../assets/img4.jpg';
import img8 from '../assets/img8.jpg';
import img10 from '../assets/img10.jpg';
import img11 from '../assets/img11.jpg';
import img12 from '../assets/img12.jpg';
import img13 from '../assets/img13.jpg';

const PHOTOS = [img2, img3, img4, img8, img10, img11, img12, img13];

const FEATURED_DAYS = {
  7: {
    src: img10,
    title: 'July Magic',
    caption: 'A golden summer month filled with warmth and bright beginnings.',
    dotColor: '#60a5fa',
    accentColor: '#60a5fa',
  },
  12: {
    src: img11,
    title: 'Pure Joy',
    caption: 'The kind of laughter that turns ordinary days into treasures.',
    dotColor: '#f472b6',
    accentColor: '#f472b6',
  },
  18: {
    src: img2,
    title: 'July 18 · Born Day',
    caption: 'The special day the world got brighter with your smile.',
    dotColor: '#4ade80',
    accentColor: '#4ade80',
  },
  21: {
    src: img3,
    title: 'Radiant Grace',
    caption: 'Unforgettable confidence, warmth, and timeless charm.',
    dotColor: '#fbbf24',
    accentColor: '#fbbf24',
  },
  25: {
    src: img12,
    title: 'Golden Chapter',
    caption: 'Every dream growing bolder and brighter with each step.',
    dotColor: '#c084fc',
    accentColor: '#c084fc',
  },
  29: {
    src: img13,
    title: '29th Birthday',
    caption: 'Celebrating you today—your brightest chapter yet.',
    dotColor: '#fb7185',
    accentColor: '#fb7185',
  },
};

const DAILY_TITLES = [
  'Morning Sunshine',
  'Sweetest Smile',
  'Starlight Glow',
  'Gentle Grace',
  'Warmest Heart',
  'Bright Horizon',
  'Summer Bloom',
  'Endless Laughter',
];

const DAILY_CAPTIONS = [
  'Wishing you calm mornings, bright smiles, and gentle moments.',
  'Every memory with you carries a light of its own.',
  'May every step ahead bring joy and quiet happiness.',
  'A reminder of how deeply cherished and amazing you are.',
  'Here is to laughter, sunshine, and dreams coming true.',
];

const DATE_MEMORIES = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  const featured = FEATURED_DAYS[day];
  if (featured) {
    return {
      src: featured.src,
      alt: featured.title,
      floor: day,
      title: featured.title,
      caption: featured.caption,
      dotColor: featured.dotColor,
      accentColor: featured.accentColor,
      featured: true,
    };
  }
  return {
    src: PHOTOS[i % PHOTOS.length],
    alt: `July ${day} memory`,
    floor: day,
    title: DAILY_TITLES[i % DAILY_TITLES.length],
    caption: DAILY_CAPTIONS[i % DAILY_CAPTIONS.length],
    accentColor: '#93c5fd',
    featured: false,
  };
});

const CALENDAR_EVENTS = DATE_MEMORIES.map((item, idx) => ({
  day: Number(item.floor),
  title: item.title,
  dotColor: item.dotColor,
  accentColor: item.accentColor,
  featured: item.featured,
  floorIndex: idx,
}));

const SceneGallery3D = ({ onComplete }) => {
  const [floor, setFloor] = useState(17); // Start on July 18 (index 17)
  const [inside, setInside] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = viewport.w < 640;

  return (
    <div
      className="relative flex h-full min-h-0 w-full max-w-[100vw] flex-col items-center overflow-x-hidden overflow-y-auto bg-[#050508]"
      style={{
        paddingTop: isMobile
          ? 'max(1rem, env(safe-area-inset-top, 0px))'
          : 'clamp(1.25rem, 3vh, 2rem)',
        paddingBottom: isMobile
          ? 'max(1.5rem, env(safe-area-inset-bottom, 0px))'
          : 'clamp(1.5rem, 4vh, 2.5rem)',
        paddingLeft: isMobile ? '0.75rem' : '1.5rem',
        paddingRight: isMobile ? '0.75rem' : '1.5rem',
      }}
    >
      <div className="ambient-aurora opacity-40" />

      <div
        className="content-wrapper pointer-events-none relative z-20 flex flex-col items-center text-center"
        style={{ marginBottom: isMobile ? '0.85rem' : '1.25rem' }}
      >
        <h1
          className="title-cinematic font-cinzel"
          style={{ color: '#ffffff' }}
        >
          Chronicles of Joy
        </h1>
        <p
          className="subtitle-elegant"
          style={{
            color: 'rgba(255, 255, 255, 0.72)',
            marginTop: '0.3rem',
            marginBottom: 0,
          }}
        >
          Choose any date on the calendar, then step inside ✨
        </p>
      </div>

      <div
        className="relative z-20 flex w-full flex-1 flex-col items-center justify-center"
        style={{ maxWidth: 'min(94vw, 1240px)', marginBlock: 'auto' }}
      >
        <ElevatorDoorsGallery
          items={DATE_MEMORIES}
          floor={floor}
          onFloorChange={(next) => {
            setFloor(next);
            AudioSys.playChime(900);
          }}
          inside={inside}
          onInsideChange={setInside}
          onStepInside={() => AudioSys.playChime(1250)}
          labels={{
            chooseFloor: 'Choose a date',
            floor: 'Date',
            stepInside: 'Open memory',
            backToElevator: 'Back to dates',
            returnHint: 'Click anywhere to return',
            arrived: 'Opened date',
          }}
          renderPanel={({ selected, selectFloor }) => (
            <MagicCalendar
              events={CALENDAR_EVENTS}
              selectedFloorIndex={selected}
              defaultMonth={6}
              defaultYear={1996}
              label="Choose a date"
              onSelectDate={(ev) => {
                selectFloor(ev.floorIndex);
              }}
            />
          )}
        />
      </div>

      <div
        className="relative z-30 flex w-full justify-center"
        style={{
          marginTop: isMobile ? '1.15rem' : '1.5rem',
          paddingBottom: '0.5rem',
        }}
      >
        <button
          type="button"
          onClick={() => {
            AudioSys.playChime(1100);
            onComplete();
          }}
          className="btn-luxury animate-fade-up"
          style={{
            backgroundColor: 'rgba(10, 10, 16, 0.78)',
            borderColor: 'rgba(212, 175, 55, 0.55)',
            color: '#f9f6ee',
          }}
        >
          Continue The Journey &rarr;
        </button>
      </div>
    </div>
  );
};

export default SceneGallery3D;
