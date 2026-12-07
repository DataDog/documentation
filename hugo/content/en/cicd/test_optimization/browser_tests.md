---
title: Instrument Your Browser Tests With RUM
description: Learn how to use CI Visibility and RUM to connect your test results with browser sessions and session replays.
aliases:
- /continuous_integration/guides/rum_integration
- /continuous_integration/integrate_tests/browser_tests
- /continuous_integration/tests/browser_tests
- /tests/browser_tests/
further_reading:
- link: "/continuous_integration/tests"
  tag: "Documentation"
  text: "Learn about Test Optimization"
- link: "/real_user_monitoring/application_monitoring/browser"
  tag: "Documentation"
  text: "Learn about RUM Browser Monitoring"
---

## Overview

Test Optimization integrates with Datadog [Real User Monitoring][2] to provide you with the tools for deep analysis of your browser tests.

### Compatibility

To enable RUM integration ensure that [Test Optimization][1] is set up for your tests and that the application being tested is instrumented using [RUM][2].

RUM integration is supported for Cypress, Playwright, WebdriverIO, and Selenium-driven browser tests.

#### Cypress

* `cypress` >= 6.7.0
* `dd-trace-js` >= 1.7.0
* `browser-sdk` >= 3.11.0

#### Selenium

* `selenium-js` >= 4.11.0, `dd-trace-js` >= 5.11.0 / >= 4.35.0
* `selenium-java` >= 3.141.59, `dd-trace-java` >= 1.34.0
* `selenium-dotnet` >= 3.0.0, `dd-trace-dotnet` >= 2.51.0
* `selenium-ruby` >= 4.0.0, `datadog-ci` >= 1.0.0.beta6
* `browser-sdk` >= 5.15.0

#### Playwright

* `playwright` >= 1.38.0
* `dd-trace-js` >= 5.46.0
* `browser-sdk` >= 5.15.0

#### WebdriverIO

* `webdriverio` >= 9.0.0 with the Mocha or Jasmine framework adapter
* `dd-trace-js` >= 5.125.0 on the v5 release line, or >= 6.14.0 on the v6 release line
* `browser-sdk` >= 5.15.0

RUM integration requires a WebDriver BiDi browser session.

<div class="alert alert-info">
From Browser SDK v5.0.0, enable the <code>allowUntrustedEvents</code> initialization parameter during the tests to correctly capture clicks.
</div>

## Connect browser tests and RUM

If you use Cypress, Playwright, WebdriverIO, or Selenium to run your browser tests and the application being tested is instrumented using [Real User Monitoring][2], your test results and their generated RUM browser sessions and session replays are automatically linked.

If a test ends before its RUM session flushes, the session and test can appear unlinked. To give the session more time to flush, set the `DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` environment variable to a value higher than the default of 500 milliseconds.

A {{< ui >}}Browser Sessions{{< /ui >}} tab appears in the Test Optimization test details side panel.

{{< img src="ci/ci-browser-session-tab.png" alt="Browser Session Tab in Test Detail" style="width:100%;">}}

The RUM session has all the data that [RUM normally collects][3] so you can debug potential issues in your browser tests, such as unexpected errors.

{{< img src="ci/ci-browser-session-tab-errors.png" alt="Browser Session Tab Errors in Test Detail" style="width:100%;">}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tests/setup/
[2]: /real_user_monitoring/application_monitoring/browser/
[3]: /real_user_monitoring/application_monitoring/browser/data_collected/
