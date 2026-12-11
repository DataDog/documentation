---
algolia:
  tags:
  - bots
description: 수신되는 RUM 요청을 식별합니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
title: RUM Explorer에서 봇 식별
---
## 개요 {#overview}

실제 사용자 활동과 합성 활동을 구분하려면 [RUM & Session Replay][1]에서 로봇 뷰를 찾을 수 있습니다.

## 장치 유형별 필터 {#filter-on-device-type}

[RUM Explorer][2]의 드롭다운 메뉴에서 {{< ui >}}Views{{< /ui >}}을 선택하고 검색 쿼리에 `@device.type:Bot`을 입력합니다.

{{< img src="real_user_monitoring/guide/identify-bots/rum-explorer-bot-views-1.png" alt="RUM Explorer에서 업데이트된 뷰 필터와 지정된 검색 쿼리" style="width:100%" >}}

뷰 목록을 검색하고 뷰 이벤트를 클릭하여 {{< ui >}}View{{< /ui >}} 측면 패널을 엽니다. {{< ui >}}Attributes{{< /ui >}} 탭을 클릭하여 {{< ui >}}Session{{< /ui >}} 아래의 {{< ui >}}Browser Name{{< /ui >}} 필드에서 봇을 확인합니다.

## 수집 시 봇 세션 필터링 {#filter-out-bot-sessions-on-intake}

봇 세션을 필터링하려면 애플리케이션이 RUM Browser SDK를 초기화할 때 `user-agent`을 [알려진 로봇 목록][3]과 대조하여 봇 세션에 대한 `0`의 `sessionSampleRate`을 조건부로 설정할 수 있습니다.

예를 들어, 다음 스크립트는 알려진 로봇 목록을 사용하여 로봇 세션을 필터링합니다.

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

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: https://app.datadoghq.com/rum/explorer
[3]: https://github.com/monperrus/crawler-user-agents