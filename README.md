# 超個人用幻想郷職員名鑑

```
本リポジトリは基本的にAIにより作成されました。
このデータを使ったいかなるトラブル、損害などにも当方は一切責任を持ちません。
```

**東方Projectの非公式二次創作**です。Lobotomy Corporation の職員向けに、チルノから高麗野あうんまで30人の髪と顔のパーツを制作しました。個人制作・無償・非営利で、両作品の公式企画ではありません。

**[プレビューと選択保存](https://xtatrax.github.io/touhou-x-lobotomy-skin-public/)　·　[30人分の一括ダウンロード](#30人分の一括ダウンロード)　·　[クレジット](CREDITS.txt)**

![30人の通常表情。背中の飾りを外した合成見本](preview.svg)

## 好きな職員を選んで保存する

[index.html](index.html) をファイルとして保存し、ブラウザーで開きます。ソースが表示される場合はファイルのダウンロードボタンを使ってください。プレビューからZIPの作成まで、このHTML単体でオフラインで動きます。

- **1人だけ**なら、顔を押して「この子だけ保存」を選びます。
- **複数人**なら、カード右上にチェックを入れ、画面下の「ZIPを保存」を押します。「三妖精」「紅魔館」や読み仮名で検索できます。絞り込んでもチェックは残り、「表示中を選択」でまとめて追加できます。
- どちらも画面下で選んだ導入形式を使います。保存前に収録する名前と飾りの有無を確認できます。

上半身と顔の表示、通常・戦闘・パニック・死亡時の閉じ目を切り替えられます。どの表情を表示しても、**1人につき髪2枚・目3枚・眉3枚・口2枚の計10枚**が入ります。輪郭・制服・背景は見本用です。

## 30人分の一括ダウンロード

標準の外見変更機能を使う場合は **CustomData 版**を選んでください。各ZIPには300枚の透過PNG、導入方法の `README.txt`、権利表記の `CREDITS.txt` が入っています。同じ職員には1種類だけを使ってください。

| 形式 | 飾りあり | 飾りなし | `LobotomyCorp_Data/` 以下の配置先 |
| --- | --- | --- | --- |
| CustomData | [ZIP](downloads/TouhouSkins-CustomData.zip) | [ZIP](downloads/TouhouSkins-CustomData-Plain.zip) | `CustomData/` |
| BaseMod | [ZIP](downloads/TouhouSkins-BaseMod.zip) | [ZIP](downloads/TouhouSkins-BaseMod-Plain.zip) | `BaseMods/Cirno/` と `BaseMods/Gensokyo/` |
| BaseMod（ZZ） | [ZIP](downloads/TouhouSkins-ZZ-BaseMod.zip) | [ZIP](downloads/TouhouSkins-ZZ-BaseMod-Plain.zip) | `BaseMods/ZZ_Cirno/` と `BaseMods/ZZ_Gensokyo/` |

飾りなし版では16人の後ろ髪から羽・尾・半霊・第三の眼などを外しています。帽子やリボンは残ります。1人ずつ変更するには、同じ形式の `Hair/Rear/` にある同名PNGだけを入れ替えます。

## 導入と取り外し

1. ゲームを終了し、セーブデータと既存の外見パーツをバックアップします。ファイルの増減や読込順でパーツ番号が変わることがあります。
2. ZIPをゲーム外で展開し、フォルダー構成を保ったままPNGを追加します。既存フォルダーを丸ごと置き換えず、同名のファイルがあれば先に退避します。標準版のチルノの前髪なら `LobotomyCorp_Data/CustomData/Hair/Front/Cirno.png` です。
3. 外見編集で髪色を白（RGB 各255）にし、髪・目・眉・口を選びます。既存職員の外見も確認してから保存してください。
4. 取り外すときは使用中の職員を標準パーツに戻し、ゲームを終了して、追加したファイルだけを取り除きます。必要に応じてバックアップを戻します。

BaseMod 版は対応環境を導入済みの方向けです。チルノ用とほかの職員用にフォルダーを分け、各 `BaseModCustomData/` にPNGを配置します。ZZ版はフォルダー名に `ZZ_` を付けたものです。ゲーム本体、BaseMod本体、DLLは含みません。ゲーム内での表示は未確認です。

## 原作と制作について

- **東方Project**　ZUN／上海アリス幻樂団の[二次創作ガイドライン](https://touhou-project.news/guideline/)には頒布先の制限があります。GitHubでのZIP配布は明記されていません。
- **Lobotomy Corporation**　Project Moon の[二次創作ガイド](https://steamcommunity.com/app/568220/discussions/0/2828702373002050715/)と[職員の外見変更ガイド](https://store.steampowered.com/news/posts/?appids=568220&enddate=1524302807&feed=steam_community_announcements)を参照しています。

髪と顔の制作やコードの作成に生成AIを利用しました。公式画像・ゲーム画面・第三者のモデルや参考画像は同梱していません。参考作品と権利表記は [CREDITS.txt](CREDITS.txt) に記載しています。

## 再生成と検証

Python 3.8 以降の標準ライブラリで、`skins/` のPNGと `src/` のテンプレート、`CREDITS.txt` からHTML・一覧画像・一括ZIPを再生成できます。入力PNGは [ハッシュ一覧](src/skins.sha256)、一括ZIPは [SHA256SUMS](downloads/SHA256SUMS) で照合できます。

```sh
python3 build.py
python3 build.py --check
```

`--check` だけを実行すると、ファイルを書き換えずに入力PNGとすべての生成物の一致を検証します。
