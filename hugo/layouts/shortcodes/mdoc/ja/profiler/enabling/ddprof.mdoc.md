<!--
C/C++/Rust (ddprof) profiler setup — self-contained.
Includes its own Requirements, Installation, and Configuration sections.
-->

{% alert level="danger" %}
`ddprof` はプレビュー版です。Datadog では、本番環境にデプロイする前に、機密情報が含まれない環境でプロファイラーを評価することを推奨しています。
{% /alert %}

コンパイル言語用のネイティブプロファイラー (`ddprof`) は、OS レベルの API を使用してプロファイリングデータを収集します。これは、C、C++、Rust などのコンパイル言語で記述されたアプリケーションに最適です。
`ddprof` から送信されたプロファイルは、Datadog ウェブアプリの _native_ ランタイムに表示されます。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][1]」をお読みください。

サポートされているオペレーティングシステム
: Linux (glibc または musl)

サポートされているアーキテクチャ
: `amd64` または `arm64` プロセッサー

Serverless
: `ddprof` は、AWS Lambda などのサーバーレスプラットフォームではサポートされていません。

OS 設定
: `perf_event_paranoid` カーネル設定が 2 以下であること (「[トラブルシューティング][2]」を参照)

デバッグ情報
: シンボルが利用可能である必要があります。シンボルテーブルが削除されている場合、プロファイラーは人間が読める形式の関数名を提供できません。

## インストール {% #installation %}

プロファイラーは、スタンドアロンの実行可能ファイルまたはライブラリとして使用できます。ライブラリとして使用する場合は、[ライブラリのインストール手順](#library)に進みます。

### スタンドアロン {% #standalone %}

1. 最新の [`ddprof` リリース][3]をダウンロードします。たとえば、`amd64` (`x86_64` とも呼ばれます) プラットフォームの最新リリースを取得する方法には、次のものがあります。

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz
   mv ddprof/bin/ddprof INSTALLATION_TARGET
   ```

   ここで `INSTALLATION_TARGET` は、`ddprof` バイナリを保存する場所を指定します。以下の例では、`INSTALLATION_TARGET` が `./ddprof` に設定されていることを前提としています。

   `aarch64` プラットフォームでは、`amd64` の代わりに `arm64` を使用します。

2. プロファイラーを含めるようにサービス呼び出しを変更します。通常のコマンドは、`ddprof` 実行可能ファイルへの最後の引数として渡されます。

   {% tabs %}

   {% tab label="環境変数" %}
   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ./ddprof myapp --arg1 --arg2
   ```

   {% alert %}
   次のようにして、通常はシェル組み込みを使用してアプリケーションを起動する場合は、

   ```bash
   exec myapp --arg1 --arg2
   ```

   代わりにその組み込みを使用して `ddprof` を呼び出す必要があります。

   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   exec ./ddprof myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="パラメーター" %}
   ```bash
   ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```

   {% alert %}
   次のようにして、通常はシェル組み込みを使用してアプリケーションを起動する場合は、

   ```bash
   exec myapp --arg1
   ```

   代わりにその組み込みを使用して `ddprof` を呼び出す必要があります。

   ```bash
   exec ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

3. アプリケーションの起動から数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][4]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][5]ガイドを参照してください。

### ライブラリ {% #library %}

このライブラリは C API を公開しています。

1. ライブラリがサポートされる [ddprof][3] のリリース (v0.8.0 以降) をダウンロードし、tarball を展開します。例:

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz --directory /tmp
   ```

2. コードで、リリースによって提供される `_dd_profiling.h_` ヘッダーで定義されている `ddprof_start_profiling()` インターフェイスを使用してプロファイラーを開始します。プロファイラーは、プログラムが終了すると自動的に停止します。プロファイラーを手動で停止するには、関数の最大ブロック時間をミリ秒単位で示す `ms` パラメーターを指定して `ddprof_stop_profiling(ms)` を使用します。C によるスタンドアロンの例 (`profiler_demo.c`) を以下に示します。

   ```cpp
   #include <stdlib.h>
   #include "dd_profiling.h"

   int foo(void) {
     int n = 0;
     for (int i = 0; i < 1000; i++) {
       n += 1;
     }
     return n;
   }

   int main(void) {
     // Initialize and start the Datadog profiler. Uses agent defaults if not
     // specified
     setenv("DD_ENV", "prod", 1);
     setenv("DD_SERVICE", "c_testservice", 1);
     setenv("DD_VERSION", "1.0.3", 1);
     ddprof_start_profiling();

     // Do some work
     for (int i = 0; i < 1e6; i++) {
       foo();
     }
     return 0;
   }
   ```

3. 抽出したディレクトリの `include` および `lib` サブディレクトリをビルドシステムに渡し、`libdd_profiling` にリンクします。上記の例では、次のようになります。

   ```bash
   gcc -I/tmp/ddprof/include -L/tmp/ddprof/lib profiler_demo.c -o profiler_demo -ldd_profiling
   ```

### 共有ライブラリのデプロイ {% #deploying-the-shared-library %}

共有ライブラリは、システムのライブラリ検索パス内に存在する必要があります。そうでない場合、アプリケーションの起動に失敗します。前述の例では、次のようになります。

```bash
./profiler_demo
./profiler_demo: error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

静的ライブラリにリンクして、これを回避します。

#### ライブラリのインストール {% #installing-the-library %}

既存の検索ディレクトリのいずれかにライブラリをコピーして、検索パスに追加します。どれが検索ディレクトリなのかを確認するには、Linux システムで以下を実行します。

```bash
ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n
```

#### 検索ディレクトリの追加 {% #appending-a-search-directory %}

`LD_LIBRARY_PATH` 環境変数を使用して、ランタイムリンカーに追加の検索パスを追加します。たとえば、前述のディレクトリレイアウトを使用する場合は、次のようにします。

```bash
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/tmp/ddprof/lib
```

## 構成 {% #configuration %}

`environment`、`service`、および `service_version` の設定は、プロファイリング UI で使用されるため推奨されます。

[すべてのパラメーターのリスト][6]を参照するか、コマンドラインを使用します。

```bash
ddprof --help
```

### ログ {% #logging %}

次のいずれかのエンドポイントにログを出力するよう構成できます。
- `stdout` は、ログを標準出力ストリームに出力します (デフォルト)。
- `stderr`は、ログを標準エラーストリームに出力します。
- `syslog`は、RFC 3164 の仕様に準拠するために、ログを syslog にパブリッシュします。
- `disable` はログを完全に無効にします。
- その他の値はファイルパスとして扱われ、先頭の `/` は絶対パスであることを示します。

### グローバル {% #global %}

実行中のすべてのプロセスをインスツルメントする場合は、`--global` オプションをお試しください。
グローバルモードはデバッグ用です。これには昇格された権限が必要です。ご使用の設定によっては、この際、ルートとしての実行、`CAP_PERFMON` の付与、`CAP_SYSADMIN` の実行、または `perf_event_paranoid` の `-1` への設定が必要になることがあります。

```bash
./ddprof --environment staging --global --service_version full-host-profile
```

ほとんどの構成では、これはプロファイラーの PID ネームスペース内に表示されるすべてのプロセスで構成されます。

[1]: /ja/profiler/enabling/supported_versions/
[2]: /ja/profiler/profiler_troubleshooting
[3]: https://github.com/DataDog/ddprof/releases
[4]: https://app.datadoghq.com/profiling
[5]: /ja/profiler/profiler_troubleshooting/ddprof/
[6]: https://github.com/DataDog/ddprof/blob/main/docs/Commands.md
