import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APITester } from "./APITester";
import "./index.css";

import logo from "./logo.svg";
import reactLogo from "./react.svg";

const images = [
  "https://griffinmilitaria.com/wp-content/uploads/2022/11/DSC00009-1.jpg",
  "https://cdn.mos.cms.futurecdn.net/qazMpwquQ7HknAZaRqWFsA-736-80.jpg.webp",
  "https://cdn.mos.cms.futurecdn.net/7gYLYiTYpNX3awGjnwRFie-959-80.png.webp",
  "https://cdn.mos.cms.futurecdn.net/ARbSik3zeHoCaiHC7iM8d5-1000-80.jpg.webp",
];

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomAd(): string {
  return images[randomBetween(0, images.length - 1)]!;
}

function getRandomDelay() {
  return randomBetween(3000, 5000);
}

type AdPopup = {
  id: string;
  image: string;
  left: number;
  top: number;
};

export function App() {
  const [ads, setAds] = useState<AdPopup[]>([]);
  const spawnTimerRef = useRef<number | undefined>(undefined);
  const closeTimersRef = useRef<Record<string, number>>({});
  const blockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function spawnAd() {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const newAd: AdPopup = {
        id,
        image: getRandomAd(),
        left: randomBetween(5, 75),
        top: randomBetween(5, 75),
      };

      setAds((current) => [...current, newAd]);

      closeTimersRef.current[id] = window.setTimeout(() => {
        setAds((current) => current.filter((ad) => ad.id !== id));
        delete closeTimersRef.current[id];
      }, 5000);

      spawnTimerRef.current = window.setTimeout(spawnAd, getRandomDelay());
    }

    spawnTimerRef.current = window.setTimeout(spawnAd, getRandomDelay());

    return () => {
      if (spawnTimerRef.current !== undefined) {
        window.clearTimeout(spawnTimerRef.current);
      }
      Object.values(closeTimersRef.current).forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    if (ads.length > 0) {
      const active = document.activeElement as HTMLElement | null;
      if (active?.blur) active.blur();
      blockRef.current?.focus();
    }
  }, [ads.length]);

  const blockKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {ads.length > 0 ? (
        <div
          ref={blockRef}
          tabIndex={0}
          className="fixed inset-0 z-40 bg-transparent pointer-events-auto"
          onKeyDown={blockKeys}
        />
      ) : null}

      {ads.map((ad) => (
        <div
          key={ad.id}
          className="fixed z-50 w-[320px] max-w-[90vw] rounded-xl border border-slate-300 bg-white shadow-2xl"
          style={{ left: `${ad.left}%`, top: `${ad.top}%` }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-3 py-2">
            <span className="text-sm font-semibold">Advertisement</span>
            <button
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
              onClick={() => setAds((current) => current.filter((item) => item.id !== ad.id))}
            >
              Close
            </button>
          </div>
          <img src={ad.image} alt="Popup ad" className="w-full rounded-b-xl object-cover" />
          <div className="p-3 text-sm text-slate-600">
            This ad closes automatically after 5 seconds.
          </div>
        </div>
      ))}

      <div className="container mx-auto p-8 text-center relative z-10">
        <div className="flex justify-center items-center gap-8 mb-8">
          <img
            src={logo}
            alt="Bun Logo"
            className="h-36 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa] scale-120"
          />
          <img
            src={reactLogo}
            alt="React Logo"
            className="h-36 p-6 transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa] [animation:spin_20s_linear_infinite]"
          />
        </div>
        <Card>
          <CardHeader className="gap-4">
            <CardTitle className="text-3xl font-bold">Bun + React</CardTitle>
            <CardDescription>
              Edit <code className="rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono">src/App.tsx</code> and save to
              test HMR
            </CardDescription>
          </CardHeader>
          <CardContent>
            <APITester />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;
