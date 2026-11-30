# Yasmin Prodigy

A gamified Scrabble-style coach PWA made for Yasmin: learn champion techniques, play 9 computer opponents, enter tournaments with real rules.

**Play / install:** https://akmalnimaladasa.github.io/yasmin-prodigy/
- Android (Chrome): open the link → tap **Add** (or ⋮ → *Install app*)
- iPhone (Safari): Share → **Add to Home Screen**

## Inside
- **Journey:** 9 worlds, 43 lessons (scoring, triple squares & double-dips, score maths, parallel plays, all 107 twos + Collins twos, J Q X Z, Q-without-U, hooks, stems, top-probability bingos, rack leave, swapping, defence, endgame, tournament rules, champion mindset, phone-app tips). Chapter chests, crowns for 100%.
- **Play:** 9 opponents (600–1950 rating), live score preview, Lexi coach rates every move (% of best) and explains *why* the best move scores (3L/3W/double-dip/bingo breakdown), nudge or show-me hints, tile tracker, move-by-move review, Elo rating.
- **Tournaments:** Club → City → Nationals → Asia Cup → World Championship. 5 rounds, standings by wins then spread, 25-min clock with 10 pts/min overtime, challenges (opponents may bluff phonies; wrong challenge = +5).
- **Arcade:** daily puzzle, best-move puzzles, Anagram Blitz, Two-Letter Rush, Bingo Hunter, Premium Sniper, mistake review, word finder.
- **Hooks:** streaks + freezes, daily goal ring, 3 daily quests, 7-day reward calendar, weekly leagues (Bronze → Diamond), coins shop (themes, tile styles, hints, freezes, double XP — no real money), badges, rating ranks to "World No. 1", synthesised sounds, haptics, confetti.
- Offline, progress on the phone, backup/restore code.

## Develop
No build step. `python3 tools/build_data.py` rebuilds `data/dict.bin` + `js/drills.js`; `node tools/test_engine.js` cross-checks the move generator; `node tools/validate.js` checks every lesson question. Bump `?v=` in index.html and sw.js on each release.

Word list: ENABLE (public domain) + official twos. Not affiliated with Scrabble® (Hasbro/Mattel).
