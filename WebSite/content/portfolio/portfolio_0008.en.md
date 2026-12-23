---
title: "Runtime Mesh Slicing"
role: "Mesh processing and physics"
description: "A Unity prototype that turns a mouse drag into a 3D cut and lets the resulting pieces move as independent rigid bodies."
---

## Turning a drag into a cutting plane

I used the camera view and the player's drag to calculate a cutting plane in 3D space. The plane stays invisible while the mesh splits along the player's stroke.

## Giving the pieces independent motion

I created a separate GameObject and Rigidbody for each resulting piece so that it could fall and rotate independently. The prototype demonstrates both the geometric cut and what happens once the pieces separate. ECS or GPU processing are options for a future version with more objects.

[Watch the slicing demonstration](https://x.com/pankun2000_/status/1773195103894409467)
