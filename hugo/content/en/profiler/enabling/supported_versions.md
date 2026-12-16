---
title: Language and Library Versions for Profiler Features
disable_sidebar: true
further_reading:
- link: "/profiler/enabling"
  tag: "Documentation"
  text: "Enabling Profiler"
- link: "/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/"
  tag: "Documentation"
  text: "Collect Frontend Profiles"
---

The following tables summarize the features available for each language runtime.
- **Minimum versions** are required to access at least one feature. If you have an earlier version, profiling is not available.
- **Feature-complete versions** give you access to **all** supported features. It's usually best if you update to the latest version of all SDKs.

<div class="alert alert-info">For more details, click the language heading in any table to go that language's setup page.</div>

## Runtime and SDK versions

To use the Datadog Profiler, use at least the minimum versions summarized in the following table. For specific profile type availability by version, see [Profile types](#profile-types).

|                                   |  [Java][1]   |   [Python][2]    |    [Go][3]    |   [Ruby][4]    | [Node.js][5]  |  [.NET][6]  |   [PHP][7]    | [Rust/C/C++][8] |
|-----------------------------------|:------------:|:----------------:|:-------------:|:--------------:|:-------------:|:-----------------------------------------------------------------------:|:-------------:|:---------------:|
| <strong>Minimum&nbsp;runtime&nbsp;version</strong> | [JDK&nbsp;8+][17]  | Python&nbsp;2.7+ | [previous major Go release][21] | Ruby&nbsp;2.5+ | Node.js&nbsp;18+ | .NET&nbsp;Core&nbsp;2.1+, .NET&nbsp;5+, .NET&nbsp;Framework&nbsp;4.6.1+ | PHP&nbsp;7.1+ |                 |
| <strong>Feature-complete runtime version</strong>       | [JDK&nbsp;11+][17] | Python&nbsp;3.6+ | [latest major Go release][21] | Ruby&nbsp;3.2+ | Node.js&nbsp;18+ |                              .NET&nbsp;7+                               | PHP&nbsp;8.0+ |                 |
| <strong>Feature-complete SDK version</strong>        | [latest][9]  |   [latest][10]   | [latest][11]  |  [latest][12]  | [latest][13]  |                              [latest][14]                               | [latest][15]  |  [latest][16]   |

## Profile types

The following table shows profile type availability by language. For optimal performance and access to all features, Datadog recommends using the latest version of the SDK for your language. If a specific runtime version isn't indicated, the profile type is available with the minimum runtime version listed in the [Runtime and SDK versions](#runtime-and-sdk-versions).


| <div style="width:150px"><div>    |                     [Java][1]                     | [Python][2]  |  [Go][3]   |  [Ruby][4] |   [Node.js][5]  |  [.NET][6]   |   [PHP][7]  | [Rust/C/C++][8] |
|-----------------------------------|:-------------------------------------------------:|:-------:|:------------:|:------:|:---------:|:-------:|:------:|:----------:|
| {{< ci-details title="CPU" >}}The time each function/method spent running on the CPU.{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}}  | {{< tooltip glossary="preview" case="title" >}} |
| {{< ci-details title="Exceptions" >}}The number of exceptions raised, including those caught.{{< /ci-details >}}   |                 {{< X >}}                 | | | | | {{< X >}} | {{< X >}}  | |
| {{< ci-details title="Allocation" >}}Number and sizes of memory allocations made by each function/method, including allocations which were subsequently freed.{{< /ci-details >}}   |                [JDK 11+][17]                 | Python 3.6+ | {{< X >}} | {{< X >}} | {{< tooltip glossary="preview" case="title" >}}<br>Node.js 26+ | {{< tooltip glossary="preview" case="title" >}}<br>.NET 6+ <br>(.NET 10 recommended)| {{< X >}} | {{< tooltip glossary="preview" case="title" >}} |
| {{< ci-details title="Heap" >}}The amount of heap memory allocated that remains in use.{{< /ci-details >}}   | [JDK 11+][17] | Python 3.6+ | {{< X >}} | {{< tooltip glossary="preview" case="title" >}}<br>Ruby 3.1+ | {{< X >}} | {{< tooltip glossary="preview" case="title" >}}<br>.NET 7+ <br>(.NET 10 recommended) | | {{< tooltip glossary="preview" case="title" >}} |
| {{< ci-details title="Wall time" >}}The elapsed time spent in each function/method. Elapsed time includes time when code is running on CPU, waiting for I/O, and anything else that happens while the function/method is running.{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="Locks" >}}The time each function/method spent waiting for and holding locks, and the number of times each function acquired a lock.{{< /ci-details >}}   |                 {{< X >}}                 | {{< X >}} | {{< X >}} | | | .NET 5+ | | |
| {{< ci-details title="I/O" >}}The time each method spent reading from and writing to files and sockets.{{< /ci-details >}}   |                 {{< X >}}                 | | | | | | {{< tooltip glossary="preview" case="title" >}} | |

## Other features

The following table outlines additional profiling features by language. For full functionality and best performance, Datadog recommends using the latest version of your language's SDK. If a specific runtime version isn't indicated, the feature is available with the minimum runtime version listed in the [Runtime and SDK versions](#runtime-and-sdk-versions).

|                                   | [Java][1]  | [Python][2]  |  [Go][3]   |  [Ruby][4] |   [Node.js][5]  |  [.NET][6]   |   [PHP][7]  | [Rust/C/C++][8] |
|-----------------------------------|:-------:|:-------:|:------------:|:------:|:---------:|:-------:|:------:|:----------:|
| {{< ci-details title="Trace to Profiling integration" >}}Find specific lines of code related to performance issues. <a href="/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces">Learn more</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="Endpoint Profiling" >}}Identify endpoints that are bottlenecks or responsible for heavy resource consumption. <a href="/profiler/connect_traces_and_profiles/#endpoint-profiling">Learn more</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="Timeline View" >}}Surface time-based patterns and work distribution over the period of a span. <a href="/profiler/connect_traces_and_profiles/#span-execution-timeline-view">Learn more</a>{{< /ci-details >}}   | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | |
| {{< ci-details title="Memory Leaks" >}}A guided workflow to assist in investigating memory leaks. <a href="/profiler/guide/solve-memory-leaks/">Learn more</a>{{< /ci-details >}}   | {{< X >}} | | {{< X >}} | | {{< X >}} | {{< X >}} | | |

## Frontend and mobile (RUM)

Datadog [Real User Monitoring (RUM)][22] supports profiling for Chromium-based browsers, iOS, and Android applications.

| | [Chromium-based browsers][23] | [iOS][24] | [Android][25] |
|---|:---:|:---:|:---:|
| **Availability** | General Availability | {{< tooltip glossary="preview" case="title" >}} | {{< tooltip glossary="preview" case="title" >}} |
| **Minimum runtime version** | Chromium-based browsers supporting the [JS Self-Profiling API][26] | iOS 15+ (not available on macOS) | Android 15 (API level 35)+ |
| **Feature-complete runtime version** | Chromium-based browsers supporting the [JS Self-Profiling API][26] | iOS 15+ | Android 16 (API level 36)+ |
| **Minimum SDK version** | Browser SDK 6.12+ | iOS SDK 3.6.0+ | Android SDK 3.16.0+ |
| **Feature-complete SDK version** | [latest][27] (7.20.0+ for early page load collection) | [latest][28] (3.14.0+ for continuous profiling) | [latest][29] |
| **Profile types** | JavaScript execution | Wall time | CPU, ANR system traces (Android 16+) |
| **Supported RUM events** | Views, actions, vitals, long tasks | Application launch (TTID, TTFD), application hangs, long tasks, Critical Operations | Application launch (TTID, TTFD), ANRs, long tasks, Critical Operations |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /profiler/enabling/?prog_lang=java
[2]: /profiler/enabling/?prog_lang=python
[3]: /profiler/enabling/?prog_lang=go
[4]: /profiler/enabling/?prog_lang=ruby
[5]: /profiler/enabling/?prog_lang=node_js
[6]: /profiler/enabling/?prog_lang=dot_net
[7]: /profiler/enabling/?prog_lang=php
[8]: /profiler/enabling/?prog_lang=rust
[9]: https://github.com/DataDog/dd-trace-java/releases
[10]: https://github.com/DataDog/dd-trace-py/releases
[11]: https://github.com/DataDog/dd-trace-go/releases
[12]: https://github.com/DataDog/dd-trace-rb/releases
[13]: https://github.com/DataDog/dd-trace-js/releases
[14]: https://github.com/DataDog/dd-trace-dotnet/releases
[15]: https://github.com/DataDog/dd-trace-php/releases
[16]: https://github.com/DataDog/ddprof/releases
[17]: /profiler/enabling/?prog_lang=java#requirements
[18]: /profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[19]: /profiler/connect_traces_and_profiles/#endpoint-profiling
[20]: /profiler/connect_traces_and_profiles/#span-execution-timeline-view
[21]: https://go.dev/doc/devel/release
[22]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/
[23]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[24]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios
[25]: /real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
[26]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[27]: https://github.com/DataDog/browser-sdk/releases
[28]: https://github.com/DataDog/dd-sdk-ios/releases
[29]: https://github.com/DataDog/dd-sdk-android/releases
