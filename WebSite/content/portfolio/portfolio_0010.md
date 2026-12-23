---
title: GPGPU物理演算（XPBD）と自作描画
role: GPU物理演算・描画の実装
tech: Unity / C# / ShaderLab / HLSL
platform: Unity
description: XPBD の物理演算結果を GPU 上で直接描画する Unity モジュール。開発時の検証では30万個のオブジェクトを扱いました。
category: Plugin
tags: develop, game, module
X: https://x.com/pankun2000_
thumbnail: assets/img/ogp.png
---

## 大量の物体をゲームに使うために

インクリメンタルゲームで、画面を埋める大量のゴミを一つずつゲームの対象として扱いたいと考え、Unity で研究用モジュールを作りました。

## 計算結果をそのまま描画に渡す

コンピュートシェーダー上で XPBD による物理演算を行い、計算した位置・姿勢を独自の描画処理に直接渡しました。この経路では Transform を CPU に読み戻す回数はゼロです。

開発時の検証では30万個のゴミを扱えました。Unity Physics の剛体と比べると挙動の精密さには差があり、大量の物体が一緒に動く遊びを優先した実装です。

## 関連リンク・開発記録

[!X](<blockquote class="twitter-tweet"><p lang="ja" dir="ltr">GPGPUでXPBDを実装してそのまま独自描画する形にしたら30万個のゴミに対応できた！<br>さすがにUnity Physicsよりかは物理挙動のクオリティに差があるけど、全然許容！<br><br>画面はまた今度！ <a href="https://t.co/bCiynWAnaC">https://t.co/bCiynWAnaC</a></p>&mdash; PanKUN.Dev (@pankun2000_) <a href="https://x.com/pankun2000_/status/2093394096668987783?ref_src=twsrc%5Etfw">August 28, 2026</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>)
