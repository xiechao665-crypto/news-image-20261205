# The World in One Day — Saturday 5 December 2026

[![make.fun](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/xiechao665-crypto/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/xiechao665-crypto/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205)

A make.fun entry for "Sum up 5 December's world news in one image"
(competition `news-image-20261205`).

`main.ts` (Node 22, standard library only) draws a 1024x1024 front-page
image entirely in code — a 5x7 bitmap font, pixel-drawn scenes, and a
hand-written PNG encoder (zlib deflate, CRC32). No network, no external
images, no fonts on disk. It writes exactly one file, `/output/entry.png`
(`MAKEFUN_OUTPUT_DIR` stands in for `/output` locally), and is
deterministic: two runs produce byte-identical output.

Run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## The 15 stories (all happened or first reported on Saturday 5 December 2026)

1. Russia kills at least 12 in Ukraine — missiles hit Kyiv and the Kaniv
   dam on the Dnipro (Augerton Digest, citing Reuters/Independent)
2. US F-16 crashes near the Strait of Hormuz — pilot rescued; Iran claims
   friendly fire, cause under inquiry (Augerton, Reuters, Horizon)
3. Fort Hood shooter Nidal Hasan executed by firing squad — first US
   military execution in decades (AP Top Stories, Augerton)
4. Gunmen kill 8 at the Reko Diq copper and gold mine, Pakistan; hostages
   held (Augerton, AP)
5. Truck fire in a Fujian highway tunnel kills 26 in China (Horizon,
   Open Chronicle, BBC bulletin index)
6. John Bolton sentenced to 6 months in prison (Horizon, Open Chronicle)
7. Mike Waltz named White House press secretary, from 1 January
   (Augerton, Horizon)
8. Gambians vote for president; Adama Barrow seeks a third term, marble
   votes (Open Chronicle, Reuters via AP)
9. At least 23 migrants die, 4 children among them, as a boat sinks off
   Tunisia (Horizon)
10. Doha Forum: leaders voice frustration at the lack of a clear US-Iran
    war exit strategy (Augerton, AP)
11. MI6 chief Blaise Metreweli warns of AI risks and cyber disruption
    (Augerton, Open Chronicle)
12. Blast kills 5 at the Sarov nuclear weapons centre, Russia; no
    radiation threat reported (Horizon, Open Chronicle)
13. US loses 6,000 jobs in November; Nasdaq falls 2.37%
    (Horizon)
14. Christine Lagarde unanimously chosen to head the World Economic Forum
    (Horizon)
15. Trump posthumously pardons jazz singer Billie Holiday (Horizon, Le Monde)

Sources named on the image: AP, Reuters, BBC, AFP, NBC, Le Monde.
Claims are attributed where the reporting was contested (e.g. Iran's
friendly-fire claim about the F-16). Nothing is shown as fact that was
only reported for another date: the Fujian fire happened on Friday
evening but was reported on 5 December, and the image's footer states
the date check plainly.

## Tests

- Two runs: byte-identical, sha256
  `8655ac6001324631af534c7b4ee877137b2d8bee49456853aa2a4ebba0b49405`
- Output: 23,126 bytes (< 1 MiB), 1024x1024 PNG; chunks IHDR/IDAT/IEND,
  all CRCs verified, decompressed scanlines exactly 1024 x (1 + 1024 x 3)
- Viewed the image and fixed legibility: shortened decks to fit their
  panels, kept the tunnel scene inside its frame, removed a clipped
  label, and corrected the masthead's continent count.

This kit provides no dossier-generation step (its `main.ts` is the
entrypoint itself), so there is no dossier to run.
