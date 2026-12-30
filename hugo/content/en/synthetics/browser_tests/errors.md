---
title: Browser Testing Errors
description: Learn what each browser test failure code means and how to fix it.
further_reading:
- link: "/synthetics/browser_tests/test_results/"
  tag: "Documentation"
  text: "Browser Testing Results"
- link: "/synthetics/notifications/conditional_alerting/"
  tag: "Documentation"
  text: "Conditional alerting"
- link: "/synthetics/api_tests/errors/"
  tag: "Documentation"
  text: "API Testing Errors"
---

## Overview

When a browser test run fails, Datadog reports a failure code and a message on the test run details page. The message describes the specific cause, such as the step that timed out or the element that could not be found. You can also use the failure code in notifications with the `synthetics.attributes.result.failure.code` variable. See [Conditional alerting][1].

## Assertion and test execution errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `API_REQUEST_FAILURE` | An HTTP request step failed. The message includes the reason for the failure. |
| `ASSERTION_FAILURE` | An assertion step did not pass. The message describes the failed check. For example, a custom JavaScript assertion returned a falsy value, or a downloaded file did not match the expected name, size, or MD5 hash. |
| `EVALUATE_JAVASCRIPT` | The custom JavaScript in a step failed to run or raised an error. The message includes the JavaScript error. |
| `EXTRACT_VARIABLE` | The test could not extract a variable. The message includes the reason. |
| `LLM_ASSERTION_FAILURE` | A natural language assertion did not pass. The message includes the reason. |
| `STEP_TIMEOUT` | A step took longer than its configured timeout. |
| `SUB_TEST_NOT_PASSED` | A step in a subtest failed. |
| `TEST_TIMEOUT` | The test reached its maximum execution time before all steps finished. |

## Element errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `ELEMENT_NOT_INTERACTABLE` | The test found the element but could not interact with it. |
| `EVALUATE_JAVASCRIPT_CONTEXT` | The page navigated while a JavaScript step was running, so the test could not extract a value or run the assertion. This error also occurs when a custom JavaScript assertion takes too long to complete. |
| `INVISIBLE_ELEMENT` | The element is on the page but is not visible. For example, another element covers it. |
| `LOCATE_ELEMENT` | The test cannot find the element on the page. If you are editing the test, save your recording to generate a more robust self-healing locator. |

## Navigation errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `FORBIDDEN_URL` | The test blocked a request because the URL targets critical infrastructure. On a private location, an administrator can allow these requests with the `allowCriticalInfraRequests` option. See [Private location configuration][2]. |
| `INVALID_URL` | The URL is invalid. Check the starting URL or the URL in the step. |
| `MISSING_BASIC_AUTH_CREDENTIALS` | The page requires HTTP basic authentication, and the test does not have credentials for it. See [Authentication in Browser Testing][3]. |
| `NAVIGATE_TO_LINK` | An email navigation step failed. The test did not receive an email, or no email it received contains a link with the expected text. |
| `OPEN_URL` | The page did not load. For example, the page took longer than the navigation timeout to load, or the server refused the connection. |
| `SERVER_CERTIFICATE` | The server's TLS certificate is invalid. |
| `UNSUPPORTED_AUTH_SCHEMA` | The site requested an authentication scheme that browser tests do not support. |

## Test configuration errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `DOWNLOAD_FILE_TOO_LARGE` | A downloaded file is larger than the maximum supported size. |
| `EMAIL_VARIABLE_NOT_DEFINED` | A step requires an email variable, and the test does not define one. |
| `INCONSISTENCIES` | The test configuration is not valid. The message lists the problems to fix. |
| `INVALID_BLOCKED_REQUEST_PATTERN` | A blocked request pattern in the test configuration is invalid. |
| `INVALID_TYPE_TEXT_DELAY` | The typing delay configured for a step is invalid. |
| `INVALID_VARIABLE_PATTERN` | A variable pattern in the test is invalid. |
| `UNSUPPORTED_STEP_TYPE` | The step type is not supported where the test runs. For example, natural language steps are not supported on private locations. |

## Step errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `PRESS_KEY` | The step uses a key or key modifier that is not supported. |
| `SELECT_OPTION` | The dropdown does not have the requested option. |
| `UPLOAD_FILES_DIALOG` | The file upload dialog did not open. |
| `UPLOAD_FILES_DYNAMIC_ELEMENT` | The step tried to upload a file to a dynamic input element, which is not supported. |
| `UPLOAD_FILES_ELEMENT_TYPE` | The selected element is not a file input. |
| `UPLOAD_FILES_NAME` | The name of an uploaded file is invalid. |

## Browser extension errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `EXTENSION_CONFLICT` | A browser extension appears to interfere with the test. The message names the extension. |
| `EXTENSION_LOAD` | The test could not load a browser extension. Browser extensions are supported on Chrome only. |

## Other errors

| <span style="display:inline-block; min-width:300px">Error</span> | Description |
| ----- | ----------- |
| `INTERNAL_ERROR` | An internal error occurred. [Contact Support][4] if the error persists. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /synthetics/notifications/conditional_alerting/
[2]: /synthetics/platform/private_locations/configuration/
[3]: /synthetics/browser_tests/app-that-requires-login/
[4]: /help/
