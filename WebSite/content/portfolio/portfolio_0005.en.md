---
title: "Scrap-Breaking Incremental Game"
role: "Gameplay and rendering engineer"
description: "A PC game in development about breaking scrap, collecting materials, and buying upgrades. I build the progression loop and prototype GPU rendering for large piles of debris."
---

## Break, collect, upgrade

Players break scrap into materials and spend them on upgrades that make the next round more productive. They can also risk materials for a larger payout. The PC game is in development, with no announced release date.

## Gameplay and rendering

I implemented the loop from destruction and collection to skill-tree upgrades, and tune the resource yields and upgrade parameters. Separate sound cues mark a successful hit and the moment materials are collected.

I moved the collected-material effect to GPU-driven rendering and experimented with compute-shader frustum culling and indirect draws. I also prototyped XPBD physics for debris. The core loop is playable while work continues on models and effects.

[Destruction and collection footage](https://x.com/pankun2000_/status/2085574143513342190) · [Rendering development notes](https://x.com/pankun2000_/status/2079889623678144776)
