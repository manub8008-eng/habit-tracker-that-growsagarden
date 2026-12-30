"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Sprout, X } from "lucide-react";
import type { PlantDTO, UserGardenItemDTO } from "@/types";

interface GardenCanvasProps {
  gardenItems: UserGardenItemDTO[];
  lockedPlants: PlantDTO[];
  newlyUnlockedPlant: PlantDTO | null;
  onDismissUnlock: () => void;
}

const stageNames = ["Seed", "Sprout", "Bud", "Bloom", "Radiant"];

function progressForStage(growthPoints: number, currentStage: number, maxStage: number) {
  if (currentStage >= maxStage) return { percent: 100, label: "Fully grown" };
  const stageStart = currentStage * 30;
  const stageEnd = (currentStage + 1) * 30;
  const percent = Math.max(0, Math.min(100, ((growthPoints - stageStart) / (stageEnd - stageStart)) * 100));
  return { percent, label: `${Math.round(percent)}% to ${stageNames[currentStage + 1]}` };
}

function PlantIllustration({ stage, name, silhouette = false }: { stage: number; name: string; silhouette?: boolean }) {
  const safeStage = Math.max(0, Math.min(4, stage));

  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={`${name} at ${stageNames[safeStage]} stage`} className="h-full w-full drop-shadow-sm">
      {safeStage === 0 && (
        <>
          <ellipse cx="50" cy="78" rx="25" ry="7" fill={silhouette ? "#d6d3d1" : "#a16207"} opacity=".28" />
          <ellipse cx="50" cy="65" rx="12" ry="8" fill={silhouette ? "#a8a29e" : "#9a7b4f"} transform="rotate(-20 50 65)" />
          <path d="M50 65c-2-12 3-20 9-25" fill="none" stroke={silhouette ? "#78716c" : "#65a30d"} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {safeStage === 1 && (
        <>
          <ellipse cx="50" cy="82" rx="28" ry="7" fill={silhouette ? "#d6d3d1" : "#65a30d"} opacity=".18" />
          <path d="M50 79V42" fill="none" stroke={silhouette ? "#78716c" : "#3f6212"} strokeWidth="5" strokeLinecap="round" />
          <path d="M49 58c-14-1-23-10-21-20 13-2 23 5 21 20Z" fill={silhouette ? "#a8a29e" : "#84cc16"} />
          <path d="M51 49c13-2 20-10 18-19-12-1-20 7-18 19Z" fill={silhouette ? "#a8a29e" : "#a3e635"} />
        </>
      )}
      {safeStage === 2 && (
        <>
          <ellipse cx="50" cy="82" rx="28" ry="7" fill={silhouette ? "#d6d3d1" : "#65a30d"} opacity=".18" />
          <path d="M50 80V35" fill="none" stroke={silhouette ? "#78716c" : "#3f6212"} strokeWidth="5" strokeLinecap="round" />
          <path d="M49 59c-15-2-22-12-18-22 14 1 21 10 18 22Z" fill={silhouette ? "#a8a29e" : "#84cc16"} />
          <path d="M51 50c14-3 21-12 17-21-13 0-20 9-17 21Z" fill={silhouette ? "#a8a29e" : "#a3e635"} />
          <path d="M50 38c-10-8-8-20 0-24 8 4 10 16 0 24Z" fill={silhouette ? "#78716c" : "#fbbf24"} />
        </>
      )}
      {safeStage === 3 && (
        <>
          <ellipse cx="50" cy="82" rx="28" ry="7" fill={silhouette ? "#d6d3d1" : "#65a30d"} opacity=".18" />
          <path d="M50 80V40" fill="none" stroke={silhouette ? "#78716c" : "#3f6212"} strokeWidth="5" strokeLinecap="round" />
          <path d="M49 62c-16-2-24-12-20-23 15 1 23 11 20 23Z" fill={silhouette ? "#a8a29e" : "#84cc16"} />
          <path d="M51 54c15-3 22-13 18-23-13 0-21 10-18 23Z" fill={silhouette ? "#a8a29e" : "#a3e635"} />
          {[0, 72, 144, 216, 288].map((rotation) => (
            <ellipse key={rotation} cx="50" cy="20" rx="8" ry="16" fill={silhouette ? "#a8a29e" : "#fb7185"} transform={`rotate(${rotation} 50 36)`} />
          ))}
          <circle cx="50" cy="36" r="8" fill={silhouette ? "#78716c" : "#facc15"} />
        </>
      )}
      {safeStage === 4 && (
        <>
          <ellipse cx="50" cy="82" rx="31" ry="7" fill={silhouette ? "#d6d3d1" : "#65a30d"} opacity=".18" />
          <path d="M50 80V42" fill="none" stroke={silhouette ? "#78716c" : "#3f6212"} strokeWidth="5" strokeLinecap="round" />
          <path d="M49 61c-17-2-26-13-21-25 16 1 24 12 21 25Z" fill={silhouette ? "#a8a29e" : "#84cc16"} />
          <path d="M51 53c16-3 24-14 20-25-14 0-23 11-20 25Z" fill={silhouette ? "#a8a29e" : "#a3e635"} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((rotation) => (
            <ellipse key={rotation} cx="50" cy="16" rx="7" ry="15" fill={silhouette ? "#78716c" : "#f472b6"} transform={`rotate(${rotation} 50 34)`} />
          ))}
          <circle cx="50" cy="34" r="10" fill={silhouette ? "#57534e" : "#fde047"} />
          <circle cx="46" cy="31" r="2" fill={silhouette ? "#a8a29e" : "#fff7ed"} />
        </>
      )}
    </svg>
  );
}

function unlockRuleLabel(plant: PlantDTO) {
  if (plant.unlockRule === "streak_days") return `${plant.unlockThreshold}-day streak`;
  if (plant.unlockRule === "total_completions") return `${plant.unlockThreshold} total completions`;
  return plant.unlockRule;
}

export default function GardenCanvas({ gardenItems, lockedPlants, newlyUnlockedPlant, onDismissUnlock }: GardenCanvasProps) {
  const [activePlot, setActivePlot] = useState<number | null>(null);
  const [collectionOpen, setCollectionOpen] = useState(false);

  const plotItems = Array.from({ length: 12 }, (_, plotIndex) =>
    gardenItems.find((item) => item.plotIndex === plotIndex) ?? null,
  );

  function dismissUnlock() {
    onDismissUnlock();
  }

  return (
    <>
      <section className="rounded-lg border border-emerald-100 bg-[#f7fbf4] p-4 sm:p-5" aria-labelledby="garden-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="garden-heading" className="flex items-center gap-2 font-semibold text-stone-900"><Sprout size={18} className="text-emerald-700" aria-hidden="true" />Virtual Garden</h2>
          <span className="text-sm text-stone-500">{gardenItems.length}/{12} plots</span>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#d6c9ac] bg-[#efe6cf] p-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
          {plotItems.map((item, plotIndex) => {
            const progress = item ? progressForStage(item.growthPoints, item.currentStage, item.plant.maxStage) : null;
            const active = activePlot === plotIndex;

            return (
              <button
                key={plotIndex}
                type="button"
                onClick={() => setActivePlot(active ? null : plotIndex)}
                onMouseEnter={() => setActivePlot(plotIndex)}
                onMouseLeave={() => setActivePlot(null)}
                aria-label={item ? `${item.plant.name}, ${stageNames[item.currentStage]}` : `Empty garden plot ${plotIndex + 1}`}
                aria-expanded={Boolean(item && active)}
                className="relative aspect-square min-w-0 rounded-md border border-[#cbbd9d] bg-[radial-gradient(circle_at_50%_80%,#9a7b4f_0,#9a7b4f_20%,#b79a66_21%,#b79a66_55%,#cdb98a_56%,#cdb98a_100%)] p-1 outline-none focus-visible:ring-3 focus-visible:ring-emerald-500/50"
              >
                {item ? (
                  <div className="absolute inset-1 bottom-2">
                    <PlantIllustration stage={item.currentStage} name={item.plant.name} />
                  </div>
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-[#7d6a46] transition hover:text-emerald-700"><span className="grid size-7 place-items-center rounded-full border border-dashed border-current text-lg">+</span></span>
                )}

                {item && active && (
                  <span className="absolute bottom-[calc(100%-2px)] left-1/2 z-20 w-44 -translate-x-1/2 rounded-md border border-stone-200 bg-white p-3 text-left shadow-xl">
                    <span className="block text-sm font-semibold text-stone-900">{item.plant.name}</span>
                    <span className="mt-0.5 block text-xs text-emerald-700">{stageNames[item.currentStage]}</span>
                    <span className="mt-2 block h-2 overflow-hidden rounded-full bg-stone-100"><span className="block h-full rounded-full bg-emerald-600" style={{ width: `${progress?.percent ?? 0}%` }} /></span>
                    <span className="mt-1 block text-[11px] text-stone-500">{progress?.label}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button type="button" onClick={() => setCollectionOpen((open) => !open)} aria-expanded={collectionOpen} className="mt-4 flex w-full items-center justify-between rounded-md border border-stone-200 bg-white px-3 py-2.5 text-sm font-semibold text-stone-800">
          <span>Plant Collection <span className="ml-1 text-stone-400">({lockedPlants.length} locked)</span></span>
          {collectionOpen ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
        </button>

        {collectionOpen && (
          <div className="mt-3 grid grid-cols-2 gap-2" aria-label="Locked plant collection">
            {lockedPlants.length === 0 ? (
              <p className="col-span-2 rounded-md border border-dashed border-emerald-200 bg-white px-3 py-5 text-center text-sm text-stone-500">You&apos;ve unlocked the full collection.</p>
            ) : lockedPlants.map((plant) => (
              <article key={plant.id} className="min-w-0 rounded-md border border-stone-200 bg-white p-3 text-center">
                <div className="mx-auto h-16 w-16 grayscale opacity-60"><PlantIllustration stage={0} name={plant.name} silhouette /></div>
                <p className="truncate text-sm font-semibold text-stone-700">{plant.name}</p>
                <p className="mt-1 text-xs leading-4 text-stone-400">Unlock: {unlockRuleLabel(plant)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {newlyUnlockedPlant && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-stone-950/35 p-4" role="status" aria-live="polite">
          <div role="dialog" aria-modal="true" aria-labelledby="unlock-title" className="w-full max-w-sm rounded-lg border border-emerald-100 bg-white p-6 text-center shadow-2xl">
            <button type="button" onClick={dismissUnlock} aria-label="Close unlock celebration" className="ml-auto grid size-11 place-items-center rounded-md text-stone-500 outline-none hover:bg-stone-100 focus-visible:ring-2 focus-visible:ring-emerald-600"><X size={17} aria-hidden="true" /></button>
            <div className="mx-auto h-28 w-28 animate-pulse"><PlantIllustration stage={0} name={newlyUnlockedPlant.name} /></div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">New plant unlocked</p>
            <h2 id="unlock-title" className="mt-1 text-2xl font-semibold text-stone-950">{newlyUnlockedPlant.name}</h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">A new spot in your garden is ready to grow.</p>
            <button type="button" onClick={dismissUnlock} className="mt-5 h-10 w-full rounded-md bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800">Keep growing</button>
          </div>
        </div>
      )}
    </>
  );
}
