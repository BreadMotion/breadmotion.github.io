---
title: メッシュ切断モジュール
role: メッシュ処理・物理挙動の実装
tech: Unity / C#
description: カメラ上のドラッグで3Dメッシュを切り、切断後の各部品を独立した剛体として動かす Unity の試作です。
category: Other
tags: develop, tool
X: https://x.com/pankun2000_
thumbnail: assets/img/ogp.png
---

## ドラッグから切断面を求める

画面上で引いた線を、カメラから見た3D空間の切断面に変換しました。切断面自体は表示せず、プレイヤーのドラッグに沿って対象のメッシュを分割します。

## 切った後の動き

分割した形状ごとに GameObject と Rigidbody を持たせ、各部品が独立して落下・回転できるようにしました。切り口だけでなく、手を離した後の動きまで確認できる研究用の試作です。対象数を増やす場合の ECS や GPU の利用は今後の検討項目です。

## 関連リンク・開発記録

[!X](<blockquote class="twitter-tweet"><p lang="ja" dir="ltr">WIP<br>お遊び実装<a href="https://x.com/hashtag/indiegame?src=hash&amp;ref_src=twsrc%5Etfw">#indiegame</a> <a href="https://x.com/hashtag/IndieGameDev?src=hash&amp;ref_src=twsrc%5Etfw">#IndieGameDev</a> <a href="https://t.co/D1s2jhgJCL">pic.twitter.com/D1s2jhgJCL</a></p>&mdash; PanKUN.Dev (@pankun2000_) <a href="https://x.com/pankun2000_/status/1773195103894409467?ref_src=twsrc%5Etfw">March 28, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>)
