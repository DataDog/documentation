---
description: ソースと送信先別に Observability Pipelines パックを閲覧します。
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/rehydrate-archived-logs-with-observability-pipelines
  tag: ブログ
  text: Observability Pipelines を使用した、任意の SIEM またはログ管理ベンダーでのアーカイブ済みログの復元
multifiltersearch:
  data:
  - description: このパックは、報告されたメッセージ全体から、迷惑メール報告用メールボックスを狙う悪意あるキャンペーンと、修復の失敗にフラグを立てます。
    destination: Any destination
    pack: '[Abnormal.ai - Abuse Campaigns](/observability_pipelines/packs/abnormal_ai_abuse_campaigns/)'
    source: Abnormal.ai
  - description: このパックは、ユーザーが迷惑メール報告用メールボックスに報告したメッセージのうち、Abnormal.ai が分析しなかったものの未処理分を追跡します。
    destination: Any destination
    pack: '[Abnormal.ai - Abuse Mailbox Messages Not Analyzed](/observability_pipelines/packs/abnormal_ai_abuse_mailbox_messages/)'
    source: Abnormal.ai
  - description: このパックは、Abnormal.ai ポータルの監査証跡から、失敗した管理者アクションと大量の修復イベントにフラグを立てます。
    destination: Any destination
    pack: '[Abnormal.ai - Audit Logs](/observability_pipelines/packs/abnormal_ai_audit_logs/)'
    source: Abnormal.ai
  - description: このパックは、VIP を標的としたビジネスメール詐欺 (BEC)、恐喝、認証情報フィッシングなど、修復されていない高リスクの電子メールの脅威にフラグを立てます。
    destination: Any destination
    pack: '[Abnormal.ai - Threats](/observability_pipelines/packs/abnormal_ai_threats/)'
    source: Abnormal.ai
  - description: このパックは、Kerberos 認証、ディレクトリサービスの変更、DCSync レプリケーションの悪用など、Active Directory
      Domain Services のイベントを処理します。
    destination: Any destination
    pack: '[Active Directory](/observability_pipelines/packs/active_directory/)'
    source: Active Directory
  - description: Akamai ログは、エッジでのクライアントのリクエストとレスポンスを示します。
    destination: Any destination
    pack: '[Akamai CDN](/observability_pipelines/packs/akamai_cdn/)'
    source: Akamai
  - description: AlphaSOC の調査結果は、ネットワーク全体で検出された DNS および IP の脅威にフラグを立てます。
    destination: Any destination
    pack: '[AlphaSOC Findings](/observability_pipelines/packs/alphasoc_findings/)'
    source: AlphaSOC
  - description: AWS CloudFront ログは、リクエスト、キャッシュの使用状況、およびエッジでのアクティビティを示します。
    destination: Any destination
    pack: '[Amazon CloudFront](/observability_pipelines/packs/amazon_cloudfront/)'
    source: AWS
  - description: このパックは Amazon Connect ログからコンタクトとエージェントに関するシグナルを抽出し、途中放棄された通話や不正のリスクにフラグを立てます。
    destination: Any destination
    pack: '[Amazon Connect](/observability_pipelines/packs/amazon_connect/)'
    source: AWS
  - description: Amazon VPC Flow Logs は、VPC リソース間のネットワークトラフィックを記録します。
    destination: Any destination
    pack: '[Amazon VPC Flow Logs](/observability_pipelines/packs/amazon_vpc_flow_logs/)'
    source: AWS
  - description: このパックは、アプリケーションコントローラーおよび API サーバーからの Argo CD の同期、正常性、および RBAC イベントを処理します。
    destination: Any destination
    pack: '[Argo CD](/observability_pipelines/packs/argo_cd/)'
    source: Argo CD
  - description: Auth0 ログは、ログイン、サインアップ、MFA、および API アクティビティを対象とします。
    destination: Any destination
    pack: '[Auth0](/observability_pipelines/packs/auth0/)'
    source: Auth0
  - description: Aviatrix Controller 監査ログは、API コマンド、実行ユーザーの特定情報、および実行結果を記録します。
    destination: Any destination
    pack: '[Aviatrix Controller API Audit](/observability_pipelines/packs/aviatrix_controller_api_audit/)'
    source: Aviatrix
  - description: Aviatrix FQDN ファイアウォールログは、外向きのドメインへのリクエストとポリシーの適用を記録します。
    destination: Any destination
    pack: '[Aviatrix FQDN Firewall](/observability_pipelines/packs/aviatrix_fqdn_firewall/)'
    source: Aviatrix
  - description: Aviatrix ゲートウェイのネットワーク統計ログは、インターフェースごとの受信/送信バイト数、パケット数、およびネットワークでのパケット破棄イベントを示します。
    destination: Any destination
    pack: '[Aviatrix Gateway Network Stats](/observability_pipelines/packs/aviatrix_gateway_network_stats/)'
    source: Aviatrix
  - description: Aviatrix ゲートウェイのシステム統計は、クラウドゲートウェイ全体のゲートウェイごとの CPU、メモリ、およびディスク使用率を示します。
    destination: Any destination
    pack: '[Aviatrix Gateway System Stats](/observability_pipelines/packs/aviatrix_gateway_system_stats/)'
    source: Aviatrix
  - description: Aviatrix DCF マイクロセグメンテーションログは、クラウドゲートウェイ間の東西方向のトラフィックに対するポリシーの適用を記録します。
    destination: Any destination
    pack: '[Aviatrix L4 Microsegmentation](/observability_pipelines/packs/aviatrix_l4_microsegmentation/)'
    source: Aviatrix
  - description: Aviatrix L7/TLS インスペクションログは、TLS セッションのコンテキストとポリシーの適用状況を記録します。
    destination: Any destination
    pack: '[Aviatrix L7/TLS Inspection](/observability_pipelines/packs/aviatrix_l7_tls_inspection/)'
    source: Aviatrix
  - description: Aviatrix Suricata IDS/IPS アラートは、ゲートウェイのネットワークトラフィックにおけるシグネチャの一致を記録します。
    destination: Any destination
    pack: '[Aviatrix Suricata IDS/IPS](/observability_pipelines/packs/aviatrix_suricata_ids_ips/)'
    source: Aviatrix
  - description: Aviatrix トンネルステータスログは、Site2Cloud およびトランジットリンクの状態変化、イベント、および障害の原因を記録します。
    destination: Any destination
    pack: '[Aviatrix Tunnel Status](/observability_pipelines/packs/aviatrix_tunnel_status/)'
    source: Aviatrix
  - description: Aviatrix VPN ゲートウェイログは、ユーザーごとのセッションライフサイクル、認証イベント、およびゲートウェイのトラフィック量を記録します。
    destination: Any destination
    pack: '[Aviatrix VPN Session](/observability_pipelines/packs/aviatrix_vpn_session/)'
    source: Aviatrix
  - description: AWS ALB は、経由する HTTP リクエストのアクティビティを記録します。
    destination: Any destination
    pack: '[AWS Application Load Balancer Logs](/observability_pipelines/packs/aws_alb/)'
    source: AWS
  - description: AWS CloudTrail は、AWS サービス全体にわたる API 呼び出しとアカウントアクティビティを記録します。
    destination: Any destination
    pack: '[AWS CloudTrail](/observability_pipelines/packs/aws_cloudtrail/)'
    source: AWS
  - description: AWS CloudWatch Logs は、Lambda、ECS などからのログストリームを記録します。
    destination: Any destination
    pack: '[AWS CloudWatch Logs](/observability_pipelines/packs/aws_cloudwatch_logs/)'
    source: AWS
  - description: AWS Config は、リソース構成の変更を監視および記録します。
    destination: Any destination
    pack: '[AWS Config](/observability_pipelines/packs/aws_config/)'
    source: AWS
  - description: AWS ELB は、Classic Load Balancer からの HTTP および HTTPS リクエストを記録します。
    destination: Any destination
    pack: '[AWS Elastic Load Balancer Logs](/observability_pipelines/packs/aws_elb/)'
    source: AWS
  - description: AWS GuardDuty は、AWS アカウント内の脅威を検出します。
    destination: Any destination
    pack: '[AWS GuardDuty](/observability_pipelines/packs/aws_guardduty/)'
    source: AWS
  - description: AWS Lambda ログは、呼び出し、エラー、およびコールドスタートを記録します。
    destination: Any destination
    pack: '[AWS Lambda](/observability_pipelines/packs/aws_lambda/)'
    source: AWS
  - description: AWS NLB は、接続アクティビティとパフォーマンスデータを記録します。
    destination: Any destination
    pack: '[AWS Network Load Balancer Logs](/observability_pipelines/packs/aws_nlb/)'
    source: AWS
  - description: AWS Route 53 は、AWS インフラストラクチャ全体の DNS クエリを記録します。
    destination: Any destination
    pack: '[AWS Route 53](/observability_pipelines/packs/aws_route_53/)'
    source: AWS
  - description: AWS Security Hub は、AWS 全体のセキュリティ上の検出結果を集約します。
    destination: Any destination
    pack: '[AWS Security Hub](/observability_pipelines/packs/aws_security_hub/)'
    source: AWS
  - description: AWS WAF は、CloudWatch、S3、または Firehose からの AWS WAF ログを記録します。
    destination: Any destination
    pack: '[AWS WAF](/observability_pipelines/packs/aws_waf/)'
    source: AWS
  - description: Azure Network Security Group v2 フローログは、接続ごとの判定結果とバイト数を記録します。
    destination: Any destination
    pack: '[Azure NSG](/observability_pipelines/packs/azure_nsg/)'
    source: Azure
  - description: BlueCat BDDS syslog は、DNS クエリと DHCP リースを記録します。
    destination: Any destination
    pack: '[BlueCat DNS](/observability_pipelines/packs/bluecat_dns/)'
    source: BlueCat
  - description: このパックは、syslog プレフィックスの有無にかかわらず、CEF 形式の Check Point ログを処理します。
    destination: Any destination
    pack: '[Check Point](/observability_pipelines/packs/checkpoint/)'
    source: Check Point
  - description: Cisco ACI syslog イベントは、ファブリックの健全性、エンドポイントの移動、および管理アクティビティを記録します。
    destination: Any destination
    pack: '[Cisco ACI](/observability_pipelines/packs/cisco_aci/)'
    source: Cisco
  - description: Cisco ASA ファイアウォールログは、トラフィック、VPN、およびセキュリティアラートに関する syslog イベントを記録します。
    destination: Any destination
    pack: '[Cisco ASA](/observability_pipelines/packs/cisco_asa/)'
    source: Cisco
  - description: このパックは、Cisco ASA の syslog イベントを Google Security Operations の UDM
      スキーマにマッピングします。
    destination: Google SecOps
    pack: '[Cisco ASA - Google SecOps](/observability_pipelines/packs/cisco_asa_google_secops/)'
    source: Cisco
  - description: このパックは、解析済みの Cisco ASA syslog イベントを Microsoft Sentinel の CommonSecurityLog
      スキーマにマッピングします。
    destination: Microsoft Sentinel
    pack: '[Cisco ASA - Microsoft Sentinel](/observability_pipelines/packs/cisco_asa_microsoft_sentinel/)'
    source: Cisco
  - description: Cisco FTD syslog イベントは、アクセス制御、侵入防止、ファイル検出、および VPN を対象とします。
    destination: Any destination
    pack: '[Cisco FTD](/observability_pipelines/packs/cisco_ftd/)'
    source: Cisco
  - description: Cisco IOS syslog は、セキュリティ、認証、およびルーティングのイベントを記録します。
    destination: Any destination
    pack: '[Cisco IOS](/observability_pipelines/packs/cisco_ios/)'
    source: Cisco
  - description: Cisco IOS のトレースバックイベントは、ソフトウェアの障害、メモリの故障、および CPU の問題を示します。
    destination: Any destination
    pack: '[Cisco IOS Traceback](/observability_pipelines/packs/cisco_ios_traceback/)'
    source: Cisco
  - description: Cisco Meraki は、アプライアンスイベント、フロー、VPN ファイアウォール、NAT フロー、および URL アクティビティを記録します。
    destination: Any destination
    pack: '[Cisco Meraki](/observability_pipelines/packs/cisco_meraki/)'
    source: Cisco
  - description: このパックは、解析済みの Cisco Meraki syslog イベントを Microsoft Sentinel の Syslog
      テーブルスキーマにマッピングします。
    destination: Microsoft Sentinel
    pack: '[Cisco Meraki - Microsoft Sentinel](/observability_pipelines/packs/cisco_meraki_microsoft_sentinel/)'
    source: Cisco
  - description: Cloudflare ログは、エッジトラフィック、パフォーマンス、およびセキュリティを示します。
    destination: Any destination
    pack: '[Cloudflare](/observability_pipelines/packs/cloudflare/)'
    source: Cloudflare
  - description: Falcon Data Replicator (FDR) は、エンドポイントの検出と応答を提供します。
    destination: Any destination
    pack: '[CrowdStrike FDR](/observability_pipelines/packs/crowdstrike/)'
    source: CrowdStrike
  - description: このベンダーに依存しない DNS クエリ/レスポンスのストリームには、トンネリングや DGA ビーコニングの指標が含まれます。
    destination: Any destination
    pack: '[DNS Stream](/observability_pipelines/packs/dns_stream/)'
    source: DNS Stream
  - description: このパックは、Exabeam に送信された Cisco ASA ファイアウォールログを処理し、ASA コードでフィルタリングして、対応不要な
      syslog ノイズを除去します。
    destination: Exabeam
    pack: '[Exabeam - Cisco ASA](/observability_pipelines/packs/exabeam_cisco_asa/)'
    source: Cisco
  - description: このパックは、Exabeam に送信された CrowdStrike Falcon Data Replicator イベントを処理し、センサーやテレメトリのノイズを除去します。
    destination: Exabeam
    pack: '[Exabeam - CrowdStrike FDR](/observability_pipelines/packs/exabeam_crowdstrike_fdr/)'
    source: CrowdStrike
  - description: このパックは、Exabeam に送信された FortiGate ファイアウォールログを処理し、通常のトラフィックやヘルスチェックのノイズを除去します。
    destination: Exabeam
    pack: '[Exabeam - Fortinet FortiGate](/observability_pipelines/packs/exabeam_fortinet_fortigate/)'
    source: Fortinet
  - description: このパックは、Exabeam に送信された PAN-OS syslog を処理し、空のトラフィックログや重複する開始トラフィックログを除去して、生の
      CSV はそのまま残します。
    destination: Exabeam
    pack: '[Exabeam - Palo Alto](/observability_pipelines/packs/exabeam_palo_alto/)'
    source: Palo Alto
  - description: このパックは、Exabeam に送信された SentinelOne EDR イベントを処理し、発生件数の多いイベント種別をサンプリングして取り込みコストを削減します。
    destination: Exabeam
    pack: '[Exabeam - SentinelOne Cloud Funnel](/observability_pipelines/packs/exabeam_sentinelone_cloud_funnel/)'
    source: SentinelOne
  - description: このパックは、Exabeam に送信された Windows イベントログを処理し、Exabeam パーサーが使用するコードに対象を絞り込んで、解析用の生の
      XML をそのまま保持します。
    destination: Exabeam
    pack: '[Exabeam - Windows](/observability_pipelines/packs/exabeam_windows/)'
    source: Windows
  - description: このパックは、Exabeam に送信された Zscaler ZIA web、ZIA DNS、および ZPA ログを処理し、通常のトラフィックをフィルタリングおよびサンプリングします。
    destination: Exabeam
    pack: '[Exabeam - Zscaler](/observability_pipelines/packs/exabeam_zscaler/)'
    source: Zscaler
  - description: ExtraHop Reveal(x) の検知機能は、ネットワークの脅威や振る舞いの異常を明らかにします。
    destination: Any destination
    pack: '[ExtraHop](/observability_pipelines/packs/extrahop/)'
    source: ExtraHop
  - description: このパックは、Microsoft Sentinel への取り込み用に、ExtraHop Reveal(x) のネットワーク検知結果に重大度と
      IP アドレスをタグ付けします。
    destination: Microsoft Sentinel
    pack: '[ExtraHop - Microsoft Sentinel](/observability_pipelines/packs/extrahop_microsoft_sentinel/)'
    source: ExtraHop
  - description: F5 ログは、トラフィック、セキュリティポリシー、および侵入イベントを記録します。
    destination: Any destination
    pack: '[F5](/observability_pipelines/packs/f5/)'
    source: F5
  - description: Fastly CDN ログは、クライアントリクエスト、キャッシュ状態、および配信パフォーマンスを記録します。
    destination: Any destination
    pack: '[Fastly](/observability_pipelines/packs/fastly/)'
    source: Fastly
  - description: このパックは、FortiGate ログを Microsoft Sentinel の CommonSecurityLog スキーマにマッピングします。
    destination: Microsoft Sentinel
    pack: '[Fortinet - Microsoft Sentinel](/observability_pipelines/packs/fortinet_microsoft_sentinel/)'
    source: Fortinet
  - description: Fortinet ファイアウォールログは、許可されたトラフィック、拒否されたトラフィック、その他のネットワークトラフィックを記録します。
    destination: Any destination
    pack: '[Fortinet Firewall](/observability_pipelines/packs/fortinet_firewall/)'
    source: Fortinet
  - description: GCP VPC ファイアウォールログは、許可および拒否されたトラフィックを記録します。
    destination: Any destination
    pack: '[GCP Firewall](/observability_pipelines/packs/gcp_firewall/)'
    source: Google Cloud
  - description: Gigamon AMI は、GigaVUE からのアプリケーショントラフィックメタデータを CEF 形式で記録します。
    destination: Any destination
    pack: '[Gigamon GigaVUE AMI CEF](/observability_pipelines/packs/gigamon_gigavue_ami_cef/)'
    source: Gigamon
  - description: Gigamon AMI は、GigaVUE からのアプリケーショントラフィックメタデータを JSON 形式で記録します。
    destination: Any destination
    pack: '[Gigamon GigaVUE AMI JSON](/observability_pipelines/packs/gigamon_gigavue_ami_json/)'
    source: Gigamon
  - description: Google Cloud 監査ログは、管理者のアクティビティとポリシー違反を記録します。
    destination: Any destination
    pack: '[Google Cloud Audit](/observability_pipelines/packs/google_cloud_audit/)'
    source: Google Cloud
  - description: このパックは、AWS VPC フローレコードを Google Security Operations の UDM スキーマにマッピングします。
    destination: Google SecOps
    pack: '[Google SecOps - AWS VPC](/observability_pipelines/packs/google_secops_aws_vpc/)'
    source: AWS
  - description: このパックは、Fortinet ファイアウォールログを Google Security Operations の UDM スキーマにマッピングします。
    destination: Google SecOps
    pack: '[Google SecOps - Fortinet Firewall](/observability_pipelines/packs/google_secops_fortinet_firewall/)'
    source: Fortinet
  - description: このパックは、PAN-OS ログを Google Security Operations の UDM スキーマに再マッピングします。
    destination: Google SecOps
    pack: '[Google SecOps - Palo Alto Firewall](/observability_pipelines/packs/google_secops_palo_alto_firewall/)'
    source: Palo Alto
  - description: このパックは、Windows セキュリティイベントを Google Security Operations の UDM スキーマにマッピングします。
    destination: Google SecOps
    pack: '[Google SecOps - Windows Event Log](/observability_pipelines/packs/google_secops_windows_event_log/)'
    source: Windows
  - description: HAProxy Ingress ログは、Kubernetes のイングレストラフィックがどのようにルーティングされ、処理されたかを記録します。
    destination: Any destination
    pack: '[HAProxy Ingress](/observability_pipelines/packs/haproxy_ingress/)'
    source: HAProxy
  - description: Infoblox NIOS syslog は、アプライアンスからの DNS、DHCP、監査、および CEF アクティビティを記録します。
    destination: Any destination
    pack: '[Infoblox](/observability_pipelines/packs/infoblox/)'
    source: Infoblox
  - description: Istio Proxy ログは、Envoy によって処理されるインバウンドおよびアウトバウンドトラフィックを記録します。
    destination: Any destination
    pack: '[Istio Proxy](/observability_pipelines/packs/istio_proxy/)'
    source: Istio
  - description: Juniper SRX Firewall は、ネットワークセッションデータを記録します。
    destination: Any destination
    pack: '[Juniper SRX Firewall Traffic Logs](/observability_pipelines/packs/juniper_srx_traffic/)'
    source: Juniper
  - description: このパックは kube-proxy のエラーと警告のみを保持し、サイクルごとに発生する通常の iptables 同期のノイズを除外します。
    destination: Any destination
    pack: '[Kube Proxy](/observability_pipelines/packs/kube_proxy/)'
    source: Kubernetes
  - description: このパックは、従来の Windows DNS Server デバッグテキストログ (dns.log) を解析し、クエリ名と応答コードをデコードします。
    destination: Any destination
    pack: '[Microsoft DNS](/observability_pipelines/packs/microsoft_dns/)'
    source: Microsoft
  - description: このパックは、AWS WAF ログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK AWS WAF Enrichment](/observability_pipelines/packs/mitre_attack_aws_waf_enrichment/)'
    source: AWS
  - description: このパックは、CloudTrail ログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK CloudTrail Enrichment](/observability_pipelines/packs/mitre_attack_cloudtrail_enrichment/)'
    source: AWS
  - description: このパックは、FortiGate ログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK FortiGate Enrichment](/observability_pipelines/packs/mitre_attack_fortigate_enrichment/)'
    source: Fortinet
  - description: このパックは、Okta ログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK Okta Enrichment](/observability_pipelines/packs/mitre_attack_okta_enrichment/)'
    source: Okta
  - description: このパックは、Palo Alto ログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK Palo Alto Enrichment](/observability_pipelines/packs/mitre_attack_palo_alto_enrichment/)'
    source: Palo Alto
  - description: このパックは、Windows イベントログに MITRE ATT&CK の戦術と手法をタグ付けします。
    destination: Any destination
    pack: '[MITRE ATT&CK Windows Enrichment](/observability_pipelines/packs/mitre_attack_windows_enrichment/)'
    source: Windows
  - description: Netskope ログは、クラウドアプリの使用状況、ポリシー、セキュリティイベントを記録します。
    destination: Any destination
    pack: '[Netskope](/observability_pipelines/packs/netskope/)'
    source: Netskope
  - description: NGINX ログは、Web サーバーへのクライアント要求と、サーバーからの応答やエラーを記録します。
    destination: Any destination
    pack: '[NGINX](/observability_pipelines/packs/nginx/)'
    source: NGINX
  - description: Okta ログは、認証、ユーザーアクティビティ、ポリシーイベントを示します。
    destination: Any destination
    pack: '[Okta](/observability_pipelines/packs/okta/)'
    source: Okta
  - description: このパックは、OpenAI 組織の監査ログで、ログイン失敗、新しい API キー、権限の変更にフラグを立てます。
    destination: Any destination
    pack: '[OpenAI - Audit Logs](/observability_pipelines/packs/openai_audit_logs/)'
    source: OpenAI
  - description: OTLP/JSON ログでは、イベントがペイロードごとに 3 階層深い resourceLogs、scopeLogs、logRecords
      配列の下にネストされます。
    destination: Any destination
    pack: '[OpenTelemetry Logs](/observability_pipelines/packs/opentelemetry_logs/)'
    source: OpenTelemetry
  - description: このパックは、SIEM とデータレイクへのルーティング用に、Orca Security のクラウド検出結果を正規化します。
    destination: Any destination
    pack: '[Orca Security](/observability_pipelines/packs/orca_security/)'
    source: Orca Security
  - description: Cortex XDR のアラートには、重大度、MITRE ATT&CK マッピング、送信元/送信先のコンテキストが含まれます。
    destination: Any destination
    pack: '[Palo Alto Cortex](/observability_pipelines/packs/palo_alto_cortex/)'
    source: Palo Alto
  - description: Palo Alto ファイアウォールログは、トラフィック、脅威、システムイベントを記録します。
    destination: Any destination
    pack: '[Palo Alto Firewall](/observability_pipelines/packs/palo_alto_firewall/)'
    source: Palo Alto
  - description: このパックは、PAN-OS ログを Microsoft Sentinel の CommonSecurityLog スキーマにマッピングします。
    destination: Microsoft Sentinel
    pack: '[Palo Alto Networks - Microsoft Sentinel](/observability_pipelines/packs/palo_alto_microsoft_sentinel/)'
    source: Palo Alto
  - description: このパックは、PAN-OS ログを Cortex XSIAM のフラット JSON スキーマに再マッピングします。
    destination: Cortex XSIAM
    pack: '[Palo Alto Networks - XSIAM](/observability_pipelines/packs/palo_alto_xsiam/)'
    source: Palo Alto
  - description: Proofpoint Email Security ログは、電子メールの脅威、フィッシング、マルウェアの検出を記録します。
    destination: Any destination
    pack: '[Proofpoint Email Security](/observability_pipelines/packs/proofpoint_email_security/)'
    source: Proofpoint
  - description: このパックは、重大度の低いノイズを除外し、新規、確認済み、再オープンされた Qualys の脆弱性検出を表示します。
    destination: Any destination
    pack: '[Qualys Detections](/observability_pipelines/packs/qualys_detections/)'
    source: Qualys
  - description: SentinelOne Cloud Funnel は、EDR と Deep Visibility のイベントを JSON としてクラウドストレージにストリーミングします。
    destination: Any destination
    pack: '[SentinelOne Cloud Funnel EDR](/observability_pipelines/packs/sentinel_one/)'
    source: SentinelOne
  - description: このパックは、一般的な RFC 3164/5424 syslog を解析し、重大度のマッピングとログ量のメトリクスを提供します。
    destination: Any destination
    pack: '[Syslog](/observability_pipelines/packs/syslog/)'
    source: Syslog
  - description: Windows DNS Server の分析ログには、クエリ、ゾーン転送、動的更新が記録されます。
    destination: Any destination
    pack: '[Windows DNS Log](/observability_pipelines/packs/windows_dns_log/)'
    source: Windows
  - description: このパックは、Microsoft 365 (M365) 統合監査ログの高リスクイベント (メール転送ルール、委任、役割の変更) にフラグを立てます。
    destination: Any destination
    pack: '[Windows Office 365](/observability_pipelines/packs/windows_office_365/)'
    source: Microsoft
  - description: Windows イベントログは、Windows ホストのシステム、アプリケーション、セキュリティのアクティビティを記録します。
    destination: Any destination
    pack: '[Windows XML](/observability_pipelines/packs/windows_xml/)'
    source: Windows
  - description: Windows イベントログは、認証、プロセス作成、アカウント管理のイベントを記録します。
    destination: Any destination
    pack: '[WinEventLog](/observability_pipelines/packs/wineventlog/)'
    source: Windows
  - description: ZScaler Internet Access (ZIA) DNS ログは、組織全体の DNS アクティビティとポリシーアクションを記録します。
    destination: Any destination
    pack: '[ZScaler ZIA DNS](/observability_pipelines/packs/zscaler_zia_dns/)'
    source: Zscaler
  - description: Zscaler Internet Access (ZIA) ファイアウォールログは、ネットワークトラフィックとセキュリティイベントを示します。
    destination: Any destination
    pack: '[Zscaler ZIA Firewall](/observability_pipelines/packs/zscaler_zia_firewall/)'
    source: Zscaler
  - description: Zscaler Internet Access (ZIA) トンネルログは、トンネルの健全性、トラフィック、重要なイベントを示します。
    destination: Any destination
    pack: '[Zscaler ZIA Tunnel](/observability_pipelines/packs/zscaler_zia_tunnel/)'
    source: Zscaler
  - description: Zscaler Internet Access (ZIA) Web ログは、ユーザーの Web アクティビティとセキュリティアクションを記録します。
    destination: Any destination
    pack: '[Zscaler ZIA Web Logs](/observability_pipelines/packs/zscaler_zia_web_logs/)'
    source: Zscaler
  - description: Zscaler Private Access は、プライベートアプリへのアクセス、セッション、接続を記録します。
    destination: Any destination
    pack: '[Zscaler ZPA](/observability_pipelines/packs/zscaler_zpa/)'
    source: Zscaler
  headers:
  - id: pack
    name: パック
  - filter_by: true
    id: source
    name: ソース
  - filter_by: true
    id: destination
    name: 宛先
  - id: description
    name: 説明
title: パック
---
## 概要 {#overview}

{{< img src="observability_pipelines/packs/packs.png" alt="Observability Pipelines のパックセクション" style="width:100%;" >}}

特定のソースから Observability Pipelines にログを送信するパイプラインを設定する際、それらのログをどのように処理および管理するかを決定する必要があることがよくあります。

次のような疑問が生じるかもしれません。

- このソースからのどのログが重要ですか？
- どのログを安全に破棄できますか？
- 反復的なログをサンプリングすべきですか？
- どのフィールドを宛先用に解析またはフォーマットする必要がありますか？

これらの決定を行うには、通常、複数のチーム間での調整と、各ログソースに関する詳細な知識が必要です。

Observability Pipelines Packs は、これらの決定を迅速かつ一貫して行うのに役立つ事前定義された構成を提供します。Packs は、Akamai、AWS CloudTrail、Cloudflare、Fastly、Palo Alto Firewall、Zscaler などの特定のログソースに対して、Datadog が推奨するベストプラクティスを適用します。

**注**: Packs は[ソースごとおよび共有のプロセッサ][4]では利用できません。

### Packs の機能 {#what-packs-do}

各 Pack には、以下を定義するソース固有の構成が含まれています。

ペイロードサイズを削減するために- **安全に削除できるフィールド**
重複イベントやヘルスチェックなど、- **ドロップできるログ**
エラーやセキュリティ検出など、- **保持または解析すべきログ**
- **フォーマットと正規化のルール**を使用して、異なる宛先や環境間でログの形式を統一する

Packs を使用すると、構成を手動で作成せずに、各ログソースに一貫した解析、フィルタリング、ルーティングロジックを適用できます。

### Packs を使用する理由 {#why-use-packs}

Packs を使用すると、チームは次のことができます。

- **取り込み量とコストを削減**するために、反復的で価値の低いイベントをフィルタリングまたはサンプリングする
- **一貫性を維持**し、環境や宛先をまたいで解析とフィールドマッピングを行う
- **セットアップを迅速化**するために、一般的なソース向けのすぐに使える構成を適用する

## セットアップ{#setup}

Packs をセットアップするには、次の手順に従います。

1. [Pipelines][1](パイプライン) ページに移動します。
1. {{< ui >}}Packs{{< /ui >}}をクリックします。
1. セットアップする Pack をクリックします。
1. Pack から新しいパイプラインを作成するか、既存のパイプラインに Pack を追加できます。
    - {{< ui >}}Add to New Pipeline{{< /ui >}}をクリックした場合、作成された新しいパイプラインでは以下のようになります。
        - 追加されたプロセッサグループをクリックして、Pack が追加した個々のプロセッサを確認し、必要に応じて編集します。詳細については、[Processors][2] を参照します。
        - パイプラインの残りの部分のセットアップ方法については、[Set Up Pipelines][3] を参照します。
    - {{< ui >}}Add to Existing Pipeline{{< /ui >}}をクリックした場合: 
        1. Pack を追加するパイプラインを選択します。
        1. {{< ui >}}Add to Existing Pipeline{{< /ui >}}をクリックします。
            1. Pack はパイプラインの最後のプロセッサグループに追加されます。
            1. グループをクリックして個々のプロセッサを確認し、必要に応じて編集します。詳細については、[Processors][2] を参照します。

## 利用可能なパック {#available-packs}

ソースまたは宛先でテーブルを検索またはフィルタリングします。詳細を表示するには、パック名を選択します。

{{< multifilter-search >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/processors/
[3]: /ja/observability_pipelines/configuration/set_up_pipelines/
[4]: /ja/observability_pipelines/processors/#per-source-and-shared-processors