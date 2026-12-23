---
title: "GPU Physics with XPBD and Custom Rendering"
role: "GPU physics and rendering"
description: "A Unity module that feeds GPU-simulated transforms directly into a custom renderer. A development test ran with 300,000 objects."
---

## Making a pile of debris playable

I wanted an incremental game to treat a large pile of scrap as individual objects that could take part in gameplay. I built this Unity module to explore how many pieces could move together.

## Keeping physics and rendering on the GPU

I implemented XPBD physics in a compute shader and fed the resulting positions and orientations directly into my renderer. That path requires zero CPU readbacks of the transforms.

In one development test the prototype handled 300,000 pieces of debris. Its rigid-body motion is less precise than Unity Physics. For this use case, I prioritised the number of pieces that could move together.

[Read the development test note](https://x.com/pankun2000_/status/2093394096668987783)
