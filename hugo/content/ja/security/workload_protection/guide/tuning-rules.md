---
aliases:
- /ja/security_platform/cloud_workload_security/guide/tuning-rules/
- /ja/security_platform/cloud_security_management/guide/tuning-rules/
- /ja/security/cloud_security_management/guide/tuning-rules
description: 検出カバレッジを維持しつつ、Workload Protection のノイズを低減するシグナル抑制を構築するためのベストプラクティス。
title: Workload Protection のセキュリティシグナルを調整するためのベストプラクティス
---
Workload Protection は、ワークロードレベルで発生する不審なアクティビティを監視します。ただし、ユーザー環境の特定の設定が原因で、無害なアクティビティが悪意のあるものとしてフラグ付けされる場合があります。良性の予期されるアクティビティがシグナルをトリガーしている場合は、そのアクティビティのトリガーを抑制してノイズを制限できます。

このガイドでは、シグナル抑制を調整するためのベストプラクティスに関する考慮事項と手順を説明します。

## 抑制戦略 {#suppression-strategy}

良性のパターンを抑制する前に、検出アクティビティのタイプに基づいてシグナルの共通特性を特定します。属性の組み合わせが具体的であればあるほど、抑制はより正確になります。

リスク管理の観点から、より少ない属性に基づいて抑制を行うと、実際の悪意のあるアクティビティを見逃す可能性が高まります。悪意のある動作の検出カバレッジを失わずに抑制を効果的に調整するには、アクティビティタイプ別に分類された以下の一般的なキー属性を考慮します。

### プロセスアクティビティ {#process-activity}

一般的なキー: 
- `@process.args`
- `@process.executable.name`
- `@process.group`
- `@process.args`
- `@process.envs`
- `@process.parent.comm`
- `@process.parent.args`
- `@process.parent.executable.path`
- `@process.executable.user`
- `@process.ancestors.executable.user`
- `@process.ancestors.executable.path`
- `@process.ancestors.executable.envs`

プロセスが正当なものかどうかを判断するには、プロセスツリーでその親プロセスを確認します。プロセス系統ツリーは、プロセスをその起源まで遡り、実行フローのコンテキストを提供します。これは、現在のプロセスに至るまでの一連のイベントを理解するのに役立ちます。

通常、親プロセスと不要なプロセス属性の両方に基づいて抑制すれば十分です。

組み合わせの例: 
- `@process.args`
- `@process.executable.group`
- `@process.parent.executable.comm`
- `@process.parent.executable.args`
- `@process.user`

長期間にわたって抑制する場合は、一時的な値を引数に含むプロセスを抑制対象にしないでください。値が変わると抑制が効かなくなるためです。

例えば、特定のプログラムは再起動時や実行時に一時ファイル (`/tmp`) を使用します。これらの値に基づいて抑制を作成しても、同様のアクティビティが検出された場合には効果がありません。

コンテナ上の特定のアクティビティから発生するすべてのシグナルのノイズを完全に抑制したいと仮定します。コンテナを起動するプロセスを開始するプロセスツリー内の完全なコマンドを選択します。実行中、プロセスはコンテナの存続期間中に存在するファイルにアクセスします。ターゲットとする動作がワークロードのロジックに関連している場合、一時的なプロセスインスタンスに基づく抑制定義では、他のコンテナでの同様のアクティビティを抑制するには効果がありません。

### ファイルアクティビティ {#file-activity}

ワークロード、対象のファイル、およびファイルにアクセスしているプロセスに関する識別情報を反映する属性に基づいて、ファイルアクティビティ関連の抑制を調整します。

一般的なキー: 
- ワークロードタグ: 
  - `kube_container_name`
  - `kube_service`
  - `host`
  - `env`
- プロセス: 
  - `@process.args`
  - `@process.executable.path`
  - `@process.executable.user`
  - `@process.group`
  - `@process.args`
  - `@process.parent.comm`
  - `@process.parent.args`
  - `@process.parent.executable.path`
  - `@process.user`
- ファイル: 
  - `@file.path`
  - `@file.inode`
  - `@file.mode`

シグナルを調査する際に実際の悪意のあるアクティビティを特定するには、プロセスがファイルにアクセスして変更を加えているコンテキストが想定内のものであるかを確認します。インフラストラクチャ全体にわたって意図したファイル操作まで抑制してしまわないよう、常に上記の共通キーから関連するすべてのコンテキスト情報を収集できる属性の組み合わせを使用してください。

組み合わせの例: 
  - `@process.args`
  - `@process.executable.path`
  - `@process.user`
  - `@file.path`
  - `kube_service `
  - `host`
  - `kube_container_name`

### DNS(ドメインネームシステム) に基づくネットワークアクティビティ {#network-dns-based-activity}

Network Activity Monitoring は DNS トラフィックをチェックし、サーバーネットワークを侵害する可能性のある不審な動作を検出することを目的としています。特定の IP(インターネットプロトコル) から DNS サーバーへのクエリをチェックする際、プライベートネットワーク IP やクラウドネットワーク IP など、既知の IP アドレス群からの正常なアクセスによってシグナルがトリガーされる可能性があります。

一般的なキー: 
- プロセス: 
  - `@process.args`
  - `@process.executable.group`
  - `@process.executable.path`
  - `@process.parent.executable.comm`
  - `@process.parent.executable.args`
  - `@process.user`
- ネットワーク/DNS 関連: 
  - `@dns.question.name`
  - `@network.destination.ip/port`
  - `@network.ip/port`

ローカルアプリケーションが DNS 名を解決するために接続を行う際は、まずルックアップを開始した IP のリストと DNS クエリを確認する必要があります。

組み合わせの例: 
  - `@network.ip/port`
  - `@network.destination.ip/port`
  - `@dns.question.*`

### カーネルアクティビティ {#kernel-activity}

カーネル関連のシグナルでは、ノイズは通常、ワークロードのロジックや特定のカーネルバージョンに関連する脆弱性に起因します。何を抑制するかを決定する前に、以下の属性を検討します。

一般的なキー: 
- プロセス
  - `@process.args`
  - `@process.executable.group`
  - `@process.executable.path`
  - `@process.parent.executable.comm`
  - `@process.parent.executable.args`
  - `@process.user`
- ファイル
  - `@file.path `
  - `@file.inode`
  - `@file.mode`

この種のアクティビティに対する属性の組み合わせは、ファイルやプロセスのアクティビティの場合と同様に定義しますが、攻撃に使用されたシステムコールに応じて、さらに具体的な条件を指定します。

例えば、Dirty Pipe は権限昇格につながる脆弱性です。ローカルユーザーがこの攻撃を利用してシステム上で権限を昇格させると重大な問題になるため、root ユーザーが想定どおりのプロセスを実行することで生じるノイズを抑制するのは理にかなっています。
- `@process.executable.user`
- `@process.executable.uid`

さらに、一部のマシンでパッチが適用されたカーネルバージョン (例えば、Dirty Pipe の脆弱性に対してパッチが適用された Linux バージョン 5.16.11、5.15.25、および 5.10) が実行されている場合でも、シグナルが作成されることに気付くかもしれません。この場合、`host`、`kube_container_name`、または `kube_service` のようなワークロードレベルのタグを組み合わせに追加します。ただし、ワークロードレベルの属性やタグを使用する場合は、それが広範囲の候補に適用され、検出対象範囲とカバレッジが減少することに注意してください。これを防ぐために、ワークロードレベルのタグとプロセスまたはファイルに基づく属性を常に組み合わせて、よりきめ細かい抑制条件を定義します。