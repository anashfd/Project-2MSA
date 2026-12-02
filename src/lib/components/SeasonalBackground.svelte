<script lang="ts">
  import { getSeason, getPhase, SOUTHERN_HEMISPHERE, type Season } from '#lib/theme/timeSeason.ts';
  import SeasonScene from './SeasonScene.svelte';
  import { scene as shared } from '#lib/theme/sceneState.svelte.ts';

  // strip = a copy of just the top bar's slice of the sky. It sits above the page content and
  // below the (transparent) top bar, so scrolled content is hidden behind the bar but the bar
  // still looks transparent. Time, season and dev overrides come from the shared state.
  let { calm = false, strip = false }: { calm?: boolean; strip?: boolean } = $props();

  $effect(() => {
    if (strip) return; // only the main background keeps the clock ticking
    const id = setInterval(() => (shared.now = new Date()), 60_000);
    return () => clearInterval(id);
  });

  const now = $derived(shared.now);
  const hour = $derived(shared.manualTime ? shared.manualHour : now.getHours() + now.getMinutes() / 60);
  const season = $derived<Season>(shared.seasonOverride || getSeason(now, SOUTHERN_HEMISPHERE));
  const phase = $derived(getPhase(hour));

  // sun and moon follow a simple arc
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const arc = (t: number) => ({ x: 8 + 84 * t, y: 64 - 54 * Math.sin(Math.PI * t) });

  const sunPos = $derived(arc(clamp01((hour - 6) / 13)));
  const moonPos = $derived(arc(clamp01(((hour + 5) % 24) / 11)));
  const sunVisible = $derived(hour >= 6 && hour < 19);
  const moonVisible = $derived(hour >= 19 || hour < 6);

  const fmt = (h: number) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
</script>

<div class="scene" class:calm class:strip data-phase={phase} data-season={season} aria-hidden="true">
  <div class="world">
    <div class="sky dawn" class:on={phase === 'dawn'}></div>
    <div class="sky day" class:on={phase === 'day'}></div>
    <div class="sky dusk" class:on={phase === 'dusk'}></div>
    <div class="sky night" class:on={phase === 'night'}></div>

    <div class="clouds"></div>

    <div class="sun" class:on={sunVisible} style="left:{sunPos.x}%; top:{sunPos.y}%"></div>
    <div class="moon" class:on={moonVisible} style="left:{moonPos.x}%; top:{moonPos.y}%"><span></span></div>

    {#if !strip}<div class="land"><SeasonScene {season} /></div>{/if}
  </div>

  <div class="shade"></div>
  <div class="dim" class:on={calm}></div>
</div>

{#if import.meta.env.DEV && !strip}
  <div class="dev">
    <label>
      Season
      <select bind:value={shared.seasonOverride}>
        <option value="">auto</option>
        <option value="spring">spring</option>
        <option value="summer">summer</option>
        <option value="autumn">autumn</option>
        <option value="winter">winter</option>
      </select>
    </label>
    <label>
      <input type="checkbox" bind:checked={shared.manualTime} />
      Time {fmt(hour)}
    </label>
    <input type="range" min="0" max="23.5" step="0.5" bind:value={shared.manualHour} disabled={!shared.manualTime} />
  </div>
{/if}

<style>
  .scene {
    position: fixed;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
    background: #0a1020;

    --hb: 1;
    --hs: 1;
    --cloud-op: 1;
    --core-a: #fff4c2;
    --core-b: #ffb84a;
    --glow-a: rgba(255, 210, 110, 0.55);
    --glow-b: rgba(255, 190, 90, 0.22);
  }
  .scene > *, .world > * { position: absolute; }

  /* top bar slice: only the first 64px, but laid out like the full-screen scene so it lines up */
  .scene.strip { z-index: 10; bottom: auto; height: 64px; }
  .scene.strip .world,
  .scene.strip .shade { bottom: auto; height: 100vh; }

  .world {
  inset: 0;
  transition: filter 0.6s ease, transform 0.6s ease;
  }
  .calm .world {
    filter: blur(9px);
    transform: scale(1.06); 
  }

  /* ---------- time of day ---------- */
  .scene[data-phase='dawn'],
  .scene[data-phase='dusk'] {
    --hb: 0.72; --hs: 1.05; --cloud-op: 0.7;
    --core-a: #ffd9ae; --core-b: #ff7f4a;
    --glow-a: rgba(255, 140, 80, 0.55); --glow-b: rgba(255, 110, 60, 0.25);
  }
  .scene[data-phase='dusk']  { --hb: 0.62; }
  .scene[data-phase='night'] { --hb: 0.3; --hs: 0.7; --cloud-op: 0.12; }

  /* ---------- seasons: day sky and clouds ---------- */
  .scene[data-season='spring'] {
    --day: linear-gradient(180deg, #4a90dc 0%, #8cc4ec 55%, #dff1e3 100%);
    --clouds:
      radial-gradient(ellipse 14% 6% at 24% 22%, rgba(255, 255, 255, 0.6), transparent 70%),
      radial-gradient(ellipse 18% 7% at 70% 14%, rgba(255, 255, 255, 0.5), transparent 70%);
  }
  .scene[data-season='summer'] {
    --day: linear-gradient(180deg, #0f5fc4 0%, #2f8de6 55%, #9bd4ff 100%);
    --clouds:
      radial-gradient(ellipse 16% 7% at 22% 24%, rgba(255, 255, 255, 0.78), transparent 70%),
      radial-gradient(ellipse 20% 8% at 62% 16%, rgba(255, 255, 255, 0.72), transparent 70%),
      radial-gradient(ellipse 14% 6% at 85% 34%, rgba(255, 255, 255, 0.6), transparent 70%);
  }
  .scene[data-season='autumn'] {
    --day: linear-gradient(180deg, #5a789f 0%, #bba08f 55%, #f5bd84 100%);
    --clouds:
      radial-gradient(ellipse 22% 7% at 30% 20%, rgba(255, 232, 210, 0.55), transparent 70%),
      radial-gradient(ellipse 18% 6% at 76% 30%, rgba(255, 225, 200, 0.45), transparent 70%);
  }
  .scene[data-season='winter'] {
    --day: linear-gradient(180deg, #6b8fb5 0%, #aec6dc 55%, #e8f0f8 100%);
    --clouds:
      radial-gradient(ellipse 60% 18% at 50% 14%, rgba(255, 255, 255, 0.6), transparent 75%),
      radial-gradient(ellipse 45% 14% at 20% 34%, rgba(255, 255, 255, 0.42), transparent 75%),
      radial-gradient(ellipse 40% 12% at 82% 28%, rgba(255, 255, 255, 0.4), transparent 75%);
  }

  /* ---------- sky ---------- */
  .sky { inset: 0; opacity: 0; transition: opacity 4s ease; }
  .sky.on { opacity: 1; }
  .day   { background: var(--day); }
  .dawn  { background: linear-gradient(180deg, #151f45 0%, #3a3a78 45%, #b95f86 80%, #ff9a62 100%); }
  .dusk  { background: linear-gradient(180deg, #14153d 0%, #51296d 45%, #d4565f 80%, #ff8a3d 100%); }
  .night {
    background:
      radial-gradient(1.5px 1.5px at 12% 14%, #fff, transparent),
      radial-gradient(1px 1px at 26% 30%, #fff, transparent),
      radial-gradient(1.5px 1.5px at 41% 10%, #fff, transparent),
      radial-gradient(1px 1px at 55% 26%, #fff, transparent),
      radial-gradient(1.5px 1.5px at 68% 12%, #fff, transparent),
      radial-gradient(1px 1px at 79% 34%, #fff, transparent),
      radial-gradient(1.5px 1.5px at 90% 18%, #fff, transparent),
      radial-gradient(1px 1px at 34% 44%, #fff, transparent),
      linear-gradient(180deg, #050a16 0%, #09132b 55%, #112248 100%);
  }

  .clouds {
    inset: 0;
    background: var(--clouds);
    opacity: var(--cloud-op);
    transition: opacity 4s ease;
  }

  /* ---------- sun and moon ---------- */
  .sun, .moon {
    transform: translate(-50%, -50%);
    opacity: 0;
    transition: left 2s linear, top 2s linear, opacity 3s ease;
  }
  .sun.on, .moon.on { opacity: 1; }

  .sun {
    width: clamp(70px, 7vw, 110px);
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 38%, var(--core-a), var(--core-b) 78%);
    box-shadow: 0 0 50px 18px var(--glow-a), 0 0 140px 60px var(--glow-b);
  }

  .moon { font-size: clamp(70px, 7vw, 110px); width: 1em; height: 1em; }
  .moon span {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    box-shadow: inset -0.2em -0.06em 0 0 #f3f5fa;
    filter: drop-shadow(0 0 14px rgba(243, 245, 250, 0.5));
  }

  /* ---------- land ---------- */
  .land {
    left: 0; right: 0; bottom: 0;
    height: 58vh;
    filter: brightness(var(--hb)) saturate(var(--hs));
    transition: filter 4s ease;
  }

  /* ---------- readability overlays ---------- */
  .shade {
    inset: 0;
    background: linear-gradient(180deg, rgba(10, 16, 32, 0.15), rgba(10, 16, 32, 0.45));
  }
  .dim {
    inset: 0;
    background: rgba(10, 16, 32, 0.36);
    opacity: 0;
    transition: opacity 0.6s ease;
  }
  .dim.on { opacity: 1; }

  /* ---------- dev preview panel ---------- */
  .dev {
    position: fixed;
    right: 14px;
    bottom: 14px;
    z-index: 50;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(10, 16, 32, 0.88);
    color: #f3f5fa;
    font-size: 0.75rem;
  }
  .dev select { margin-left: 6px; }
</style>
