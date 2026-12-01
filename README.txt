ミニゲームひろば　サイト一式

■ 中身
index.html … ゲーム一覧（トップページ）
about.html … このサイトについて（運営者名・連絡先を書き換える）
privacy.html … プライバシーポリシー（日付などを書き換える）
ads.txt … AdSense用（審査に通ったらIDを入れる）
firebase-config.js … オンライン対戦の設定（FIREBASE_SETUP.txt を見て書き換える）
database.rules.json … オンライン対戦のデータベースのルール
FIREBASE_SETUP.txt … オンライン対戦を使えるようにする手順
games/ … ゲーム本体 114本

■ 公開する前に書き換えるところ
1. about.html の「運営者」と「お問い合わせ」
2. privacy.html の「制定日」と「アクセス解析」
3. サイト名「ミニゲームひろば」を変えたい場合は、3つのHTMLの中の文字を置き換える

■ 無料で公開する方法（例：GitHub Pages）
1. GitHubのアカウントを作る
2. 新しいリポジトリを作り、このフォルダの中身をすべてアップロードする
3. リポジトリの Settings → Pages で、ブランチを main にして保存する
4. 数分後に表示される https://〜.github.io/〜/ がサイトのアドレス

■ 広告（AdSense）
1. サイトを公開してから、Google AdSenseに申し込む（18歳以上）
2. 審査に通ったら、index.html などの先頭にあるコメントを外してIDを入れる
3. 「広告枠」と書いてある場所に、AdSenseで作った広告コードを貼る
4. ads.txt にIDを入れる

■ オンライン対戦（リバーシ）
FIREBASE_SETUP.txt の手順で設定すると、ランダム対戦と合言葉対戦が使えるようになります。
設定しなくても、CPU対戦はそのまま遊べます。

■ 会員登録・ランキング
account.js … Googleログイン・ニックネーム・ランキングへの記録送信（46本のゲームに入っています）
ranking.html … ランキングのページ
・ランキングの名前や記録を消したいときは、Firebaseコンソールの Realtime Database で
  scores/ゲーム名/（その人のID） を削除してください。
