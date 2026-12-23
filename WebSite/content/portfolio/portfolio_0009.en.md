---
title: "Runtime Mesh Texture Painting"
role: "Rendering module and input integration"
description: "A Unity HDRP module that paints onto a mesh's base map during play. I connected it to the sample character and tested it on different meshes."
---

## Painting a surface during play

I built the painting logic as a standalone module in Unity's HDRP sample. The sample character still handles movement. I adapted its input script to forward painting actions to the module, which writes the selected colour onto the mesh's base map.

## Choosing a colour and testing other meshes

The Inspector provides colour selection and an eyedropper. I tested the same painting interaction on different meshes. An in-game colour picker is a possible extension to the prototype.

[Watch it work on another mesh](https://x.com/pankun2000_/status/2071579498185912505)
