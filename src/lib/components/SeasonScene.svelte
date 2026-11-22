<script lang="ts">
  import type { Season } from '#lib/theme/timeSeason.ts';
  let { season }: { season: Season } = $props();
</script>

<svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <!-- shared trees -->
    <g id="leafy">
      <rect x="-5" y="-70" width="10" height="70" fill="#4a3426" />
      <circle cx="0" cy="-95" r="38" fill="currentColor" />
      <circle cx="-26" cy="-78" r="26" fill="currentColor" />
      <circle cx="26" cy="-80" r="28" fill="currentColor" />
      <circle cx="4" cy="-120" r="24" fill="currentColor" />
      <circle cx="-8" cy="-112" r="16" fill="#fff" fill-opacity="0.16" />
    </g>
    <g id="pine">
      <rect x="-5" y="-30" width="10" height="30" fill="#4a3b30" />
      <path d="M0 -150 L-26 -105 H26 Z M0 -125 L-36 -70 H36 Z M0 -95 L-46 -30 H46 Z" fill="#2f4d45" />
      <path d="M0 -150 L-13 -128 H13 Z M0 -125 L-18 -97 H18 Z M0 -95 L-23 -62 H23 Z" fill="#fff" fill-opacity="0.95" />
    </g>

    <!-- summer: beach -->
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fdcea" />
      <stop offset="1" stop-color="#1f93b8" />
    </linearGradient>
    <g id="frond"><path d="M0 0 C30 -28 72 -26 100 6 C70 -8 34 -8 0 0 Z" /></g>
    <g id="palm">
      <path d="M0 0 C8 -50 -6 -100 10 -150" stroke="#7a5a3a" stroke-width="9" fill="none" stroke-linecap="round" />
      <g transform="translate(10 -150)" fill="#2f7d46">
        <use href="#frond" transform="rotate(-30)" />
        <use href="#frond" transform="rotate(10)" />
        <use href="#frond" transform="rotate(48)" />
        <use href="#frond" transform="scale(-1 1) rotate(-30)" />
        <use href="#frond" transform="scale(-1 1) rotate(10)" />
        <use href="#frond" transform="scale(-1 1) rotate(48)" />
      </g>
    </g>

    <!-- spring: flowers and butterflies -->
    <g id="flower">
      <circle cx="0" cy="-4" r="3.2" fill="currentColor" />
      <circle cx="4" cy="0" r="3.2" fill="currentColor" />
      <circle cx="0" cy="4" r="3.2" fill="currentColor" />
      <circle cx="-4" cy="0" r="3.2" fill="currentColor" />
      <circle cx="0" cy="0" r="2.2" fill="#ffd54a" />
    </g>
    <g id="butterfly">
      <ellipse cx="-5" cy="-3" rx="6" ry="4" fill="currentColor" transform="rotate(-20 -5 -3)" />
      <ellipse cx="5" cy="-3" rx="6" ry="4" fill="currentColor" transform="rotate(20 5 -3)" />
      <ellipse cx="-4" cy="3" rx="4" ry="3" fill="currentColor" opacity="0.85" />
      <ellipse cx="4" cy="3" rx="4" ry="3" fill="currentColor" opacity="0.85" />
      <rect x="-0.8" y="-5" width="1.6" height="11" fill="#3b2a2a" />
    </g>

    <!-- autumn: barn, hay, pumpkins, leaves, birds -->
    <g id="barn">
      <rect x="-45" y="-60" width="90" height="60" fill="#a8322a" />
      <path d="M-52 -58 L0 -94 L52 -58 Z" fill="#6e1f1a" />
      <rect x="-14" y="-34" width="28" height="34" fill="#7a2420" />
      <path d="M-14 -34 L14 0 M14 -34 L-14 0" stroke="#fff" stroke-width="2.5" />
      <rect x="-14" y="-34" width="28" height="34" fill="none" stroke="#fff" stroke-width="2.5" />
      <rect x="-6" y="-72" width="12" height="10" fill="#f6e7c8" />
    </g>
    <g id="bale">
      <circle r="14" fill="#e6c36a" />
      <circle r="9" fill="none" stroke="#c9a24a" stroke-width="1.5" />
      <circle r="4" fill="none" stroke="#c9a24a" stroke-width="1.5" />
    </g>
    <g id="pumpkin">
      <ellipse rx="16" ry="13" fill="#f08a24" />
      <ellipse rx="8" ry="13" fill="none" stroke="#c96a12" stroke-width="1.6" />
      <rect x="-2" y="-18" width="4" height="7" rx="1" fill="#5a7a2a" />
    </g>
    <path id="gleaf" d="M0 -7 C6 -3 6 3 0 8 C-6 3 -6 -3 0 -7 Z" fill="currentColor" />
    <path id="bird" d="M0 0 q8 -9 16 0 q8 -9 16 0" fill="none" stroke="#4a3a38" stroke-width="2.2" stroke-linecap="round" />

    <!-- winter: cabin and snowman -->
    <g id="cabin">
      <rect x="-40" y="-44" width="80" height="44" fill="#8a5a3a" />
      <path d="M-40 -33 H40 M-40 -22 H40 M-40 -11 H40" stroke="#6e4529" stroke-width="1.5" />
      <path d="M-54 -40 L0 -84 L54 -40 Z" fill="#f7fafd" />
      <path d="M-54 -40 H54 L50 -34 H-50 Z" fill="#cfdceb" />
      <rect x="22" y="-80" width="10" height="26" fill="#7a5a4a" />
      <rect x="20" y="-84" width="14" height="5" fill="#f7fafd" />
      <rect x="-9" y="-28" width="18" height="28" fill="#5a3a24" />
      <rect x="16" y="-36" width="16" height="16" fill="#ffd36b" />
      <path d="M24 -36 V-20 M16 -28 H32" stroke="#8a5a3a" stroke-width="1.5" />
      <circle cx="27" cy="-94" r="7" fill="#fff" opacity="0.6" />
      <circle cx="31" cy="-108" r="9" fill="#fff" opacity="0.45" />
      <circle cx="37" cy="-126" r="11" fill="#fff" opacity="0.3" />
    </g>
    <g id="snowman">
      <circle cx="0" cy="-24" r="26" fill="#fff" stroke="#cfdceb" stroke-width="2" />
      <circle cx="0" cy="-62" r="19" fill="#fff" stroke="#cfdceb" stroke-width="2" />
      <circle cx="0" cy="-90" r="13" fill="#fff" stroke="#cfdceb" stroke-width="2" />
      <path d="M-18 -66 L-42 -80 M18 -66 L42 -82" stroke="#5a3a24" stroke-width="3" stroke-linecap="round" />
      <rect x="-14" y="-80" width="28" height="6" rx="3" fill="#d9453a" />
      <rect x="6" y="-78" width="6" height="16" rx="3" fill="#d9453a" />
      <path d="M0 -90 L16 -86 L0 -84 Z" fill="#ff8a3d" />
      <circle cx="-5" cy="-94" r="1.8" fill="#222" />
      <circle cx="5" cy="-94" r="1.8" fill="#222" />
      <circle cx="0" cy="-62" r="2" fill="#222" />
      <circle cx="0" cy="-52" r="2" fill="#222" />
      <rect x="-10" y="-112" width="20" height="14" fill="#2b2b33" />
      <rect x="-16" y="-100" width="32" height="4" rx="2" fill="#2b2b33" />
    </g>
  </defs>

  {#if season === 'spring'}
    <!-- rainbow peeking over the hills -->
    <g fill="none" stroke-width="18" opacity="0.32">
      <path stroke="#ff6b6b" d="M420 480 A300 300 0 0 1 1020 480" />
      <path stroke="#ffa94d" d="M438 480 A282 282 0 0 1 1002 480" />
      <path stroke="#ffe066" d="M456 480 A264 264 0 0 1 984 480" />
      <path stroke="#8ce99a" d="M474 480 A246 246 0 0 1 966 480" />
      <path stroke="#74c0fc" d="M492 480 A228 228 0 0 1 948 480" />
      <path stroke="#b197fc" d="M510 480 A210 210 0 0 1 930 480" />
    </g>

    <path fill="#a9d1b5" d="M0 300 C160 250 320 290 520 260 C720 230 900 290 1100 255 C1250 232 1360 262 1440 250 V600 H0 Z" />
    <path fill="#74b66f" d="M0 380 C200 330 380 400 620 350 C860 300 1060 390 1260 345 C1350 325 1400 340 1440 335 V600 H0 Z" />
    <use href="#leafy" color="#f4a9c4" transform="translate(210 500) scale(1.15)" />
    <use href="#leafy" color="#f6bbd1" transform="translate(1180 505) scale(0.95)" />
    <use href="#leafy" color="#f2a0bd" transform="translate(1330 500) scale(0.7)" />
    <path fill="#4f9f52" d="M0 470 C240 420 460 490 720 450 C980 410 1200 480 1440 440 V600 H0 Z" />

    <!-- stream with a little bridge -->
    <path fill="#7cc7e8" d="M690 455 C720 470 640 500 690 530 C740 560 640 580 680 600 H800 C770 575 860 555 800 525 C750 495 840 470 780 452 Z" />
    <path fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round" d="M705 480 C720 495 700 510 715 525" />
    <path fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round" d="M760 560 C770 570 755 580 765 592" />
    <path fill="#8b6b4a" d="M652 552 Q745 518 838 552 V560 Q745 526 652 560 Z" />
    <path fill="none" stroke="#6b4a2f" stroke-width="3" d="M670 543 V528 M820 543 V528" />
    <path fill="none" stroke="#6b4a2f" stroke-width="3" d="M668 530 Q745 505 822 530" />

    <!-- wildflower meadow -->
    <use href="#flower" x="60" y="570" color="#b79cf0" />
    <use href="#flower" x="120" y="520" color="#ff8fb5" />
    <use href="#flower" x="160" y="490" color="#ffd54a" />
    <use href="#flower" x="200" y="555" color="#ffd54a" />
    <use href="#flower" x="250" y="590" color="#ffffff" />
    <use href="#flower" x="290" y="505" color="#ffffff" />
    <use href="#flower" x="360" y="575" color="#b79cf0" />
    <use href="#flower" x="450" y="530" color="#ff8fb5" />
    <use href="#flower" x="540" y="585" color="#ffd54a" />
    <use href="#flower" x="580" y="555" color="#ffd54a" />
    <use href="#flower" x="600" y="520" color="#ff6b6b" />
    <use href="#flower" x="870" y="570" color="#ff8fb5" />
    <use href="#flower" x="900" y="520" color="#ff8fb5" />
    <use href="#flower" x="930" y="590" color="#ffffff" />
    <use href="#flower" x="980" y="560" color="#ffd54a" />
    <use href="#flower" x="1010" y="495" color="#b79cf0" />
    <use href="#flower" x="1060" y="505" color="#ffffff" />
    <use href="#flower" x="1140" y="580" color="#b79cf0" />
    <use href="#flower" x="1180" y="490" color="#ffd54a" />
    <use href="#flower" x="1220" y="525" color="#ff8fb5" />
    <use href="#flower" x="1280" y="590" color="#ff8fb5" />
    <use href="#flower" x="1300" y="560" color="#ffd54a" />
    <use href="#flower" x="1380" y="510" color="#ff6b6b" />
    <use href="#flower" x="1420" y="575" color="#ffffff" />

    <!-- butterflies -->
    <use href="#butterfly" color="#ffd54a" transform="translate(520 430) scale(1.4) rotate(-15)" />
    <use href="#butterfly" color="#ff8fb5" transform="translate(980 405) scale(1.3) rotate(12)" />
    <use href="#butterfly" color="#8fb8ff" transform="translate(1130 445) scale(1.2) rotate(-8)" />
    <use href="#butterfly" color="#ffd54a" transform="translate(300 455) scale(1.1) rotate(10)" />

  {:else if season === 'summer'}
    <path fill="#86a9cb" d="M0 320 L140 230 L240 290 L380 190 L520 300 L660 240 L800 310 L960 200 L1100 295 L1240 235 L1340 290 L1440 250 V600 H0 Z" />
    <path fill="#6f9fc0" d="M0 360 L180 300 L330 345 L520 280 L700 350 L900 295 L1080 350 L1260 300 L1440 340 V600 H0 Z" />

    <rect y="380" width="1440" height="220" fill="url(#sea)" />
    <path fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"
          d="M0 420 Q90 414 180 420 T360 420 T540 420 T720 420 T900 420 T1080 420 T1260 420 T1440 420" />
    <path fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="2"
          d="M0 450 Q90 444 180 450 T360 450 T540 450 T720 450 T900 450 T1080 450 T1260 450 T1440 450" />
    <path d="M880 396 L880 366 L902 396 Z" fill="#fff" />
    <path d="M872 398 H908 L902 405 H878 Z" fill="#8b5e3c" />

    <path fill="#dcc35c" d="M0 392 C150 366 300 388 460 420 C540 436 610 455 680 480 V600 H0 Z" />
    <use href="#leafy" color="#3f7d3c" transform="translate(240 470) scale(0.9)" />
    <use href="#leafy" color="#4c9248" transform="translate(430 495) scale(0.6)" />

    <path fill="#f3dca4" d="M0 545 C200 525 420 548 600 522 C820 490 1050 445 1250 438 C1340 435 1400 440 1440 436 V600 H0 Z" />
    <path fill="none" stroke="#fff" stroke-opacity="0.8" stroke-width="4"
          d="M600 522 C820 490 1050 445 1250 438 C1340 435 1400 440 1440 436" />

    <use href="#palm" transform="translate(1040 505) scale(1.1)" />
    <use href="#palm" transform="translate(1220 495) scale(0.85)" />

    <g transform="translate(1340 520)">
      <rect x="-2" y="-90" width="4" height="95" fill="#8b6b4a" />
      <path d="M-48 -88 A48 48 0 0 1 0 -136 L0 -88 Z" fill="#ff7a59" />
      <path d="M0 -136 A48 48 0 0 1 48 -88 L0 -88 Z" fill="#fff7ea" />
    </g>

  {:else if season === 'autumn'}
    <path fill="#c7a284" d="M0 310 C180 260 340 300 540 270 C740 240 920 300 1120 262 C1260 238 1370 268 1440 255 V600 H0 Z" />

    <!-- migrating birds -->
    <use href="#bird" transform="translate(980 232)" />
    <use href="#bird" transform="translate(1016 250) scale(0.9)" />
    <use href="#bird" transform="translate(1052 236) scale(0.95)" />
    <use href="#bird" transform="translate(1090 256) scale(0.8)" />

    <path fill="#d17a30" d="M0 390 C220 340 400 410 640 360 C880 310 1080 400 1280 355 C1360 337 1410 350 1440 346 V600 H0 Z" />
    <use href="#barn" transform="translate(760 372) scale(1.1)" />
    <use href="#bale" x="540" y="405" />
    <use href="#bale" x="574" y="412" />

    <use href="#leafy" color="#e08a2e" transform="translate(170 500) scale(1.2)" />
    <use href="#leafy" color="#c8452a" transform="translate(420 505) scale(0.85)" />
    <use href="#leafy" color="#f0b840" transform="translate(1050 500) scale(1)" />
    <use href="#leafy" color="#d9602a" transform="translate(1300 505) scale(1.15)" />
    <path fill="#a65118" d="M0 480 C260 430 480 495 740 458 C1000 420 1220 488 1440 450 V600 H0 Z" />

    <!-- dirt path from the barn -->
    <path fill="#e3bd7c" d="M748 374 C735 410 705 440 725 480 C745 520 650 550 650 600 H830 C830 550 790 520 800 480 C810 440 790 410 772 374 Z" />

    <!-- wooden fence -->
    <path fill="none" stroke="#6b4a2f" stroke-width="4" d="M878 510 L1365 493 M878 524 L1365 507" />
    <g fill="#6b4a2f">
      <rect x="878" y="506" width="5" height="34" />
      <rect x="938" y="504" width="5" height="34" />
      <rect x="998" y="502" width="5" height="34" />
      <rect x="1058" y="500" width="5" height="34" />
      <rect x="1118" y="498" width="5" height="34" />
      <rect x="1178" y="496" width="5" height="34" />
      <rect x="1238" y="494" width="5" height="34" />
      <rect x="1298" y="492" width="5" height="34" />
      <rect x="1358" y="490" width="5" height="34" />
    </g>

    <!-- pumpkin patch -->
    <use href="#pumpkin" transform="translate(140 575) scale(1.3)" />
    <use href="#pumpkin" transform="translate(192 586)" />
    <use href="#pumpkin" transform="translate(243 572) scale(1.1)" />
    <use href="#pumpkin" transform="translate(330 592) scale(0.9)" />
    <use href="#pumpkin" transform="translate(1180 594) scale(1.1)" />
    <use href="#pumpkin" transform="translate(1260 582) scale(1.4)" />
    <use href="#pumpkin" transform="translate(1332 588)" />
    <use href="#pumpkin" transform="translate(1392 572) scale(1.2)" />

    <!-- fallen leaves -->
    <use href="#gleaf" color="#e08a2e" transform="translate(200 545) rotate(30)" />
    <use href="#gleaf" color="#c8452a" transform="translate(330 520) rotate(100)" />
    <use href="#gleaf" color="#f0b840" transform="translate(480 560) rotate(-40)" />
    <use href="#gleaf" color="#d9602a" transform="translate(570 520) rotate(70)" />
    <use href="#gleaf" color="#c8452a" transform="translate(100 585) rotate(15)" />
    <use href="#gleaf" color="#f0b840" transform="translate(610 590) rotate(-70)" />
    <use href="#gleaf" color="#e08a2e" transform="translate(940 575) rotate(50)" />
    <use href="#gleaf" color="#c8452a" transform="translate(1100 575) rotate(-20)" />
    <use href="#gleaf" color="#f0b840" transform="translate(1220 560) rotate(120)" />
    <use href="#gleaf" color="#d9602a" transform="translate(1380 560) rotate(-60)" />

  {:else}
    <path fill="#cddcec" d="M0 320 C200 270 380 310 600 280 C820 250 1000 310 1220 270 C1320 252 1390 275 1440 265 V600 H0 Z" />
    <use href="#pine" transform="translate(300 400) scale(0.5)" opacity="0.7" />
    <use href="#pine" transform="translate(360 405) scale(0.4)" opacity="0.7" />
    <use href="#pine" transform="translate(1080 395) scale(0.55)" opacity="0.7" />
    <path fill="#e3ecf6" d="M0 395 C240 350 440 415 680 370 C920 325 1120 405 1320 360 C1380 347 1420 355 1440 352 V600 H0 Z" />

    <!-- frozen lake -->
    <ellipse cx="520" cy="440" rx="190" ry="26" fill="#bcd8ee" />
    <ellipse cx="520" cy="440" rx="190" ry="26" fill="none" stroke="#fff" stroke-width="4" />
    <path fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"
          d="M410 436 L470 431 M520 446 L610 440 M440 450 L500 447" />

    <!-- log cabin with smoke -->
    <use href="#cabin" transform="translate(930 392)" />

    <use href="#pine" transform="translate(180 500) scale(1.2)" />
    <use href="#pine" transform="translate(280 505) scale(0.85)" />
    <use href="#pine" transform="translate(1160 500) scale(1.05)" />
    <use href="#pine" transform="translate(1290 505) scale(1.35)" />
    <path fill="#f8fbfe" d="M0 480 C260 440 500 495 760 462 C1020 430 1240 490 1440 455 V600 H0 Z" />

    <use href="#snowman" transform="translate(250 585) scale(1.1)" />
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: 100%; }
</style>
