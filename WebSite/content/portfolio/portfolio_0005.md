---
title: ゴミ破壊インクリメンタルゲーム（開発中）
role: ゲームプレイ・描画エンジニア
tech: Unity / C# / Discord
platform: PC
description: ゴミを壊し、集めた素材で次の強化を選ぶPCゲーム。大量の破片や素材を扱うため、ゲーム進行とGPU描画の両方を実装しています。
category: Game
tags: game, steam, discord
X: https://x.com/pankun2000_
thumbnail: assets/img/ogp.png
---

## 壊す、集める、強化する

ゴミを破壊して素材を集め、次の破壊を効率化する強化に使うゲームです。素材を賭けて一度に増やす選択肢もあります。PC 向けに開発中で、発売日は未定です。

## 担当した仕組み

破壊から素材獲得、スキルツリーによる強化までの進行を実装し、獲得量や強化パラメーターを調整しています。クリックによる破壊音と素材回収音を別々のタイミングで鳴らし、操作の結果を音でも伝えます。

画面に集まる素材を描く処理は GPU 側に移し、コンピュートシェーダーによる視錐台カリングとインダイレクト描画を試しました。大量の破片には XPBD を使った物理演算も試作しています。基本の進行が動く段階で、現在はモデルと演出を制作中です。

## 関連リンク・開発記録

[!X](<blockquote class="twitter-tweet"><p lang="ja" dir="ltr">久ぶりのWIP動画<br><br>- ゴミシェーダーにメッシュ破壊表現追加<br>- 仮作成のGPU駆動描画の素材獲得表現<br>- SE管理機能の実装とゴミクリック時、素材獲得時のSE再生<br>- 今までのメインカメラをサブカメラにしてRenderTexture化<br>-… <a href="https://t.co/IYgAOzEbnk">pic.twitter.com/IYgAOzEbnk</a></p>&mdash; PanKUN.Dev (@pankun2000_) <a href="https://x.com/pankun2000_/status/2085574143513342190?ref_src=twsrc%5Etfw">August 7, 2026</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>)

[!X](<blockquote class="twitter-tweet"><p lang="ja" dir="ltr">WIP<br><br>最近はGPU駆動描画周りで色々最適化してました<br><br>- GPU Resident Drawer<br>- CS Frustom Culling<br>- GPU Instancing <br>- Indirect Rendering<br>- DOTS ECS<br>- Parallel Job System<br><br>メッシュの頂点数も 3万×1、1.5万×3、100×2 だからモデルを本格的に揃えたらパフォーマンスが上がる予定… <a href="https://t.co/RkBTVI8ofN">pic.twitter.com/RkBTVI8ofN</a></p>&mdash; PanKUN.Dev (@pankun2000_) <a href="https://x.com/pankun2000_/status/2079889623678144776?ref_src=twsrc%5Etfw">July 22, 2026</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>)
