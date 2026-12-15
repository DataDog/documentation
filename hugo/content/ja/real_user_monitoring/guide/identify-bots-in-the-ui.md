---
algolia:
  tags:
  - bots
description: 受信する RUM リクエストを特定します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
title: RUM Explorer でボットを特定する
---
## 概要 {#overview}

実際のユーザーアクティビティとシンセティックアクティビティを区別するために、[RUM & Session Replay][1] でロボットによるビューを見つけることができます。

## デバイスタイプによるフィルタリング {#filter-on-device-type}

[RUM Explorer][2] で、ドロップダウンメニューから {{< ui >}}Views{{< /ui >}} を選択し、検索クエリに `@device.type:Bot` を入力します。

{{< img src="real_user_monitoring/guide/identify-bots/rum-explorer-bot-views-1.png" alt="RUM Explorer で更新されたビューフィルターと指定された検索クエリ" style="width:100%" >}}

ビューのリストを検索し、ビューイベントをクリックして {{< ui >}}View{{< /ui >}} サイドパネルを開きます。{{< ui >}}Attributes{{< /ui >}} タブをクリックし、{{< ui >}}Session{{< /ui >}} の下にある {{< ui >}}Browser Name{{< /ui >}} フィールドでボットであることを確認します。

## インテーク時のボットセッションの除外 {#filter-out-bot-sessions-on-intake}

ボットセッションを除外するには、アプリケーションが RUM Browser SDK を初期化する際に、`user-agent` を[既知のロボットのリスト][3]と照合することで、ボットセッションに対して `0` の `sessionSampleRate` を条件付きで設定できます。

例えば、このサンプルスクリプトでは、既知のロボットのリストを使用して、ロボットのセッションを除外します: 

{{< code-block lang="java" disable_copy="false" collapsible="true" >}}
// regex patterns to identify known bot instances:
let botPattern = "(googlebot\/|bot|Googlebot-Mobile|Googlebot-Image|Google favicon|Mediapartners-Google|bingbot|slurp|java|wget|curl|Commons-HttpClient|Python-urllib|libwww|httpunit|nutch|phpcrawl|msnbot|jyxobot|FAST-WebCrawler|FAST Enterprise Crawler|biglotron|teoma|convera|seekbot|gigablast|exabot|ngbot|ia_archiver|GingerCrawler|webmon |httrack|webcrawler|grub.org|UsineNouvelleCrawler|antibot|netresearchserver|speedy|fluffy|bibnum.bnf|findlink|msrbot|panscient|yacybot|AISearchBot|IOI|ips-agent|tagoobot|MJ12bot|dotbot|woriobot|yanga|buzzbot|mlbot|yandexbot|purebot|Linguee Bot|Voyager|CyberPatrol|voilabot|baiduspider|citeseerxbot|spbot|twengabot|postrank|turnitinbot|scribdbot|page2rss|sitebot|linkdex|Adidxbot|blekkobot|ezooms|dotbot|Mail.RU_Bot|discobot|heritrix|findthatfile|europarchive.org|NerdByNature.Bot|sistrix crawler|ahrefsbot|Aboundex|domaincrawler|wbsearchbot|summify|ccbot|edisterbot|seznambot|ec2linkfinder|gslfbot|aihitbot|intelium_bot|facebookexternalhit|yeti|RetrevoPageAnalyzer|lb-spider|sogou|lssbot|careerbot|wotbox|wocbot|ichiro|DuckDuckBot|lssrocketcrawler|drupact|webcompanycrawler|acoonbot|openindexspider|gnam gnam spider|web-archive-net.com.bot|backlinkcrawler|coccoc|integromedb|content crawler spider|toplistbot|seokicks-robot|it2media-domain-crawler|ip-web-crawler.com|siteexplorer.info|elisabot|proximic|changedetection|blexbot|arabot|WeSEE:Search|niki-bot|CrystalSemanticsBot|rogerbot|360Spider|psbot|InterfaxScanBot|Lipperhey SEO Service|CC Metadata Scaper|g00g1e.net|GrapeshotCrawler|urlappendbot|brainobot|fr-crawler|binlar|SimpleCrawler|Livelapbot|Twitterbot|cXensebot|smtbot|bnf.fr_bot|A6-Indexer|ADmantX|Facebot|Twitterbot|OrangeBot|memorybot|AdvBot|MegaIndex|SemanticScholarBot|ltx71|nerdybot|xovibot|BUbiNG|Qwantify|archive.org_bot|Applebot|TweetmemeBot|crawler4j|findxbot|SemrushBot|yoozBot|lipperhey|y!j-asr|Domain Re-Animator Bot|AddThis)";

let regex = new RegExp(botPattern, 'i');

// define var conditionalSampleRate as 0 if the userAgent matches a pattern in botPatterns
// otherwise, define conditionalSampleRate as 100
let conditionalSampleRate = regex.test(navigator.userAgent) ? 0 : 100

// initialize the RUM Browser SDK and set sessionSampleRate to conditionalSampleRate
datadogRum.init({
 // ... config options
  sessionSampleRate: conditionalSampleRate,
});
{{< /code-block >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: https://app.datadoghq.com/rum/explorer
[3]: https://github.com/monperrus/crawler-user-agents