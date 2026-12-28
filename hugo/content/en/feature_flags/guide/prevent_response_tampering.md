---
title: Verify Flag Responses with Response Signing
description: Verify that browser flag assignments come from Datadog and answer the current request. In required mode, response signing rejects tampered, spoofed, and replayed responses.
further_reading:
- link: "/feature_flags/client/javascript/"
  tag: "Documentation"
  text: "JavaScript Feature Flags"
- link: "/feature_flags/concepts/flag_key_obfuscation/"
  tag: "Documentation"
  text: "Flag Key Obfuscation"
algolia:
  tags: ['response tampering', 'origin attestation', 'response signing', 'response integrity', 'replay protection', 'signed flag assignments', 'man-in-the-middle', 'feature flags security', 'RFC 9421', 'HTTP message signatures']
---

{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="Response signing is in Preview" >}}
Feature Flags response signing is in Preview. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your account team.<br><br>The response signing SDK option is experimental. Its name and behavior can change in a minor release.
{{< /callout >}}

Response signing verifies that each feature flag assignment response came from Datadog, was not changed in transit, and answers the current request. Without a check from the Datadog edge to the application, a client application cannot confirm these facts about a network response.

With response signing, Datadog signs each response with ECDSA P-256. The signature uses a profile of [RFC 9421 HTTP Message Signatures][1]. The SDK verifies the signature against a Datadog root certificate that ships inside the SDK. In `required` mode, this protects your flag assignments against tampered, spoofed, and replayed responses, and against responses moved from one request to another. `observe` mode only reports failures. Response signing is available in the browser SDK, `@datadog/openfeature-browser`.

To [enable response signing](#enable-response-signing), you set one SDK option. You do not manage keys, certificates, or Datadog settings. Response signing does not encrypt traffic, which TLS still does. It does not protect against the device owner or against a party that can change your page scripts. See [Limits of response signing](#limits-of-response-signing). A flag proxy is not supported.

## Key terms

Response tampering
: A change to a response after the server sends it and before the application uses it.

Origin attestation
: Cryptographic proof of which party produced a response. With response signing, the proof shows that Datadog produced the response.

Replay
: The delivery of a valid earlier response in place of the response to the current request.

Pinned root
: A root certificate that the SDK contains and trusts.

## Response tampering and origin attestation

Client-side feature flags control application behavior, such as which features are visible, which code paths run, and which experiment variant a user sees. The SDK receives these flag assignments from Datadog in an HTTPS response.

TLS encrypts the connection between the browser and the server that terminates TLS. TLS alone does not prove to the application that the response body came from Datadog. A response can pass through components that terminate or re-establish TLS, for example:

- Corporate or network proxies that inspect TLS traffic.
- Content delivery and caching layers.
- Debugging proxies or network tools that a user installs and trusts on a device.

Any of these components can change a response, return a different response, or return an old response. The application cannot detect this without a check that is independent of the transport. This check is _origin attestation_: proof that Datadog produced this exact response for this exact request.

### Threats and protections

The following table lists the threats to flag assignment responses and the protection that response signing gives for each threat in `required` mode. In `observe` mode, the SDK reports these failures but uses the response. A party that can change your page scripts, such as a TLS-inspecting proxy, can also remove the check. See [Limits of response signing](#limits-of-response-signing).

| Threat | Example | Protected | How |
| --- | --- | --- | --- |
| Changed response | A network component changes a flag value in the response from `false` to `true`. | Yes | The signature covers the exact response body, the HTTP status, and each response header that affects flag values. A change of one byte causes verification to fail. |
| Spoofed response | A server that is not Datadog returns its own flag assignments. | Yes | The SDK accepts only a signature from a Datadog certificate that leads to a root built into the SDK. |
| Replayed response | An attacker stores a valid response and returns it later. | Yes | Each request carries a new random value that the signature covers, and each signature expires after at most 5 minutes. |
| Response for a different request | An attacker returns a valid response for a different user, client token, or URL. | Yes | The signature covers the request URL, the request body, the client token, and the request headers that select flag assignments. |
| Removed signature | An attacker removes the signature so that the SDK accepts an unsigned response. | Yes | The SDK rejects a response that has no signature. It does not retry without signing. |
| Blocked refresh | An attacker blocks new responses so that the application keeps old flag values. | Yes, after at most 5 minutes | The attacker cannot change the values. When the signature of the last verified response expires, evaluations return default values. See [Signature expiry](#signature-expiry). |
| Eavesdropping | A network observer reads flag values. | Not by signing | TLS encrypts the traffic. Signing does not encrypt. |
| Inspection by the device owner | The user reads flag values in the browser developer tools. | No | The device owner can always read data that the application receives. Do not put secrets in client-side flag values. |
| Changed application code | A user changes the SDK script or the page, for example with browser developer tools or a debugging proxy. | No | The SDK reaches the page over the network. A party that can change scripts can remove the check. |
| Compromised device or application | Malware or a browser extension changes values after verification. | No | Signing protects data in transit. It cannot protect an application whose code an attacker controls. Enforce sensitive decisions on your server. |

## How response signing works

When you enable response signing, the SDK verifies three properties before it uses a response:

- **Origin**: Datadog produced the response.
- **Integrity**: Nobody changed the response, or the parts of the request that select the flag assignments.
- **Request binding**: The response answers this exact request. It is not a copy of an earlier response.

In `required` mode, the SDK rejects a response that fails any of these checks, and your application does not receive unverified flag values. In `observe` mode, the SDK reports the failure but accepts the response.

### Trust model

Datadog signs each response with a short-lived certificate. Each SDK release contains the Datadog root certificate that it trusts. The SDK accepts a signature only from a certificate that Datadog issued for the flag endpoint of your site and that leads to this root. The SDK does not trust the browser certificate store, and it does not accept a root from the network.

The SDK verifies the signature against the request that it sent and the response that it received. In `required` mode, it does this before it parses the flag assignments, so unverified data never reaches flag evaluation.

### Certificate rotation

Datadog issues new signing certificates and rotates them automatically. Each signing certificate is valid for at most 72 hours. Each response carries the certificates that the SDK needs, so rotation needs no SDK update and no application change.

Datadog generates each signing key at its edge network, and the signing key does not leave the edge. Datadog keeps the keys of the root and intermediate certificates separately from the edge. The intermediate certificates are valid for 1 year.

The built-in root certificate is valid for 20 years. An SDK version stops verifying responses after its built-in root certificate expires. After that time, `required` clients return default values. Keep the SDK in your application up to date.

## Enable response signing

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `@datadog/openfeature-browser` version `X.Y.Z` or later. Set `experimentalResponseSigning` when you create the provider:

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  env: '<ENV_NAME>',
  experimentalResponseSigning: { mode: 'required' },
})
{{< /code-block >}}

`experimentalResponseSigning` has one option, `mode`: `'off'` (default), `'observe'`, or `'required'`. See [Modes](#modes). The SDK exports the types `ResponseSigningConfiguration`, `ResponseSigningMode`, and `ResponseSigningFailureReason`.

Use the default flag endpoint of a [supported Datadog site](#supported-datadog-sites). You do not configure keys or certificates. Datadog enables signing for your organization during Preview.

**Initialization**: In `'required'` mode, initialization waits for a verified response. The provider has no default initialization timeout, so a slow response delays the provider for as long as the request takes. To limit the wait, use `withTimeout` and `withRetry`. See [Set a timeout and retries for flag configuration requests][2]. If you set another custom `flagConfigurationFetch`, it must send the request without change and return the exact response bytes and headers.

**Verifier files with the CDN bundle**: In `'observe'` and `'required'` modes, the SDK loads the verifier code as a separate script file. If you install the SDK from npm, your bundler includes this file. If you use the CDN bundle, do these steps:

1. Serve the `chunks/` directory in the same directory as `datadog-openfeature-browser.js`.
1. Serve each SDK release from its own versioned directory. The chunk filenames contain a content hash, so a cached main file can request chunk files of its own release only.
1. If your page has a Content Security Policy without `strict-dynamic`, allow scripts from the chunk location.

The chunk loads without Subresource Integrity. An `integrity` attribute on the main script does not cover the verifier code.

If the verifier does not load within 5 seconds, `'required'` mode sends no assignment request and reports the reason `verifier-unavailable`. `'observe'` mode sends the request without signing. The SDK tries to load the verifier again on the next fetch.

**Cross-origin headers**: The Datadog flag endpoint sends the CORS headers that response signing needs. If a component on the network path removes them, the browser cannot read the signature, and verification fails with `missing-proof` or `invalid-proof`.

### Modes

The default mode is `off`.

| Mode | Behavior on a supported Datadog flag endpoint | Behavior on other endpoints |
| --- | --- | --- |
| `off` | The SDK does not request or verify signatures, and it does not load the verifier. Requests and responses are the same as without this option. | Same as on a supported endpoint. |
| `observe` | The SDK requests a signature and verifies it. If verification fails, the SDK logs a warning in the browser console and uses the flags as unverified flags. | The SDK logs one warning and sends the ordinary request without signing. |
| `required` | The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response. | The SDK sends no assignment request. Evaluations return default values. |

Use `observe` to test signing in your application before you enforce it with `required`. Observe-mode failures appear only in the browser console of each user. Before you switch to `required`, test in your own browsers, or forward these console warnings to your own logging in a test build. In `required` mode, the SDK never sends an unsigned request and never accepts unverified flags.

### Supported Datadog sites

Response signing works on the default flag endpoint of these Datadog sites: `datadoghq.com`, `us3.datadoghq.com`, `us5.datadoghq.com`, `datadoghq.eu`, `ap1.datadoghq.com`, `ap2.datadoghq.com`, and `uk1.datadoghq.com`.

### Proxies and custom endpoints

Response signing does not support a flag proxy (`flaggingProxy`) or a custom flag endpoint. The SDK has no trusted root for such an endpoint. In `required` mode, the SDK sends no flag request to it, and evaluations return default values. In `observe` mode, response signing stays off for it.

A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a signed header causes verification to fail. A redirect also causes the request to fail.

If you do not enable response signing, nothing changes. The SDK sends the same requests and receives the same responses as before.

### Confirm that response signing works

1. Open the browser developer tools and select the **Network** tab.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature` header.
1. Confirm that the response includes the `Signature` header.
1. Confirm that the browser console shows no `Flag response signing failed` message. In `observe` mode, the provider is ready also when verification fails.
1. Confirm that the provider status is `READY` and that flag evaluations return assigned values, not reason `ERROR`.

## Verification failures

In `required` mode, the SDK rejects a response if any check fails. In `observe` mode, the SDK reports the same verification failures but accepts the response. The SDK reports each verification failure with a reason code. A redirect is different: when response signing is on, a redirected request fails in both modes, as a request failure without a reason code.

| Reason code | Meaning | What to check |
| --- | --- | --- |
| `missing-proof` | The response has no signature headers. | A proxy or CDN removed the signature headers, or Datadog did not enable response signing for your organization. |
| `invalid-proof` | The signature headers are present but not valid. | A proxy or CDN changed the response headers. |
| `invalid-certificate` | The signing certificate is not a valid Datadog Feature Flags certificate for this endpoint. | The response did not come from Datadog, or the network intercepts TLS. Contact Datadog Support. |
| `invalid-signature` | The signature does not match the request and the response. | The request or the response changed in transit. |
| `expired-proof` | The signature or a certificate is not valid at the device time. See [Device clock](#device-clock). | Check the device clock. If the clock is correct, contact Datadog Support. |
| `response-too-large` | The response body is larger than the size limit for signed responses. | Contact Datadog Support. |
| `unsupported-request` | The SDK cannot sign this request. | Use the default flags endpoint and request options. |
| `unavailable-crypto` | The browser cryptography API is not available. | Use a secure (HTTPS) context. |
| `missing-anchor` | The SDK has no trusted root for this endpoint. | Use the default flag endpoint of a supported site, without a flag proxy or a custom flag endpoint. |
| `unsupported-site` | This SDK release does not support response signing on this Datadog site. | Use a [supported Datadog site](#supported-datadog-sites). Update the SDK. |
| `verifier-unavailable` | The SDK could not load its verifier code. | With the CDN bundle, serve the `chunks/` directory and let the page load scripts from it. See [Enable response signing](#enable-response-signing). |

The SDK logs each failure once for each reason code, in this format:

```text
Flag response signing failed (<code>): <what failed>. <fix hint>.
```

In `required` mode, the message is an error. In `observe` mode, the message is a warning and ends with "Flags are not verified." Error messages do not contain the client token, the evaluation context, the response, or certificate data. The type `ResponseSigningFailureReason` lists the reason codes.

When the SDK rejects a response, it does not apply the response. The SDK does not retry the request without signing. In `required` mode, an attacker cannot force the SDK to use unsigned responses. An attacker can still block responses, and evaluations then return default values.

### How the provider reports failures

- When a signing failure makes initialization or a context change fail, the OpenFeature SDK emits one `PROVIDER_ERROR` event. The event message contains the verification failure message. OpenFeature can add a prefix to the message. This event has no error code, so do not filter signing failures on `errorCode`.
- If no verified assignments are available for the evaluation context, evaluations return the default value with reason `ERROR`, error code `GENERAL`, and the verification failure message.
- In `'observe'` mode, verification failures do not emit provider errors or change evaluation reasons.

### Flags in required mode

In `required` mode, the provider keeps verified flag assignments in memory only. It does not use the persistent cache or `initialFlagsConfiguration`.

- Before the first verified response, and after a page reload, flag evaluations return the default value that your code supplies.
- After a change to the evaluation context, evaluations return default values until a verified response for the new context arrives.
- When a refresh fails, also because of a verification failure, the provider continues to serve verified flags for the same evaluation context until their signature expires.
- In all other cases, evaluations return your default values. Choose default values that are safe for your application.

When you change the mode, the provider does not reuse flags cached in the earlier mode, so evaluations return default values until the first response in the new mode.

In `required` mode, flag delivery depends on response signing. If Datadog does not sign a response, the SDK rejects it, and evaluations return default values.

### Device clock

Verification uses the device clock. A device clock that is wrong by more than 30 seconds can cause `expired-proof` failures. After the SDK verifies a signature, a device clock that is set back does not extend the signature.

The SDK stores one small response signing value in `localStorage`. It contains no flag data. When `localStorage` is not available, the SDK keeps the value in memory for the current page.

## Signature expiry

Each signature expires at most 5 minutes after Datadog issues it. It can expire sooner. In `required` mode, when the signature of the last verified response expires:

- The provider status changes to `ERROR`, and it emits one `PROVIDER_ERROR` event with error code `GENERAL`.
- Evaluations return default values with reason `ERROR`, error code `GENERAL`, and the message `The verified flag configuration proof has expired`.
- A new verified response changes the status to `READY` and emits `PROVIDER_READY`.

The provider detects expiry with a timer at the expiry time and with a check at each flag evaluation.

### Fetch again before expiry

The SDK fetches flag assignments only at initialization and when the evaluation context changes. It does not fetch again when a signature expires. To keep verified flags in use, set the evaluation context again with the current context before the signature expires:

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(OpenFeature.getContext());
{{< /code-block >}}

Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Limit the age of flags

`staleAfter` and `expireAfter` are optional provider settings that limit how long the provider uses flags without a new response. They are not response signing options, and they apply in all response signing modes, including `off`. By default, there is no limit. For details, see [Limit the age of flags][3] in the JavaScript client setup.

## Limits of response signing

- **Signing does not protect against the device owner.** A party that can change your page scripts, such as a TLS-inspecting proxy or a debugging proxy, can also remove the check. Signing protects mainly against components that change API responses but not page scripts, and against accidental changes to responses. Do not use client-side flags as the only control for entitlements or security kill switches. Enforce them on your server.
- **Signing does not encrypt responses.** TLS encrypts the traffic. Signing adds a check on top of TLS.
- **Signing does not hide flag values.** The device owner can read the assignments, the flag values, and the signature. Do not put secrets in client-side flag values. To reduce readable flag names in responses, see [Flag Key Obfuscation][4].
- **Signing does not protect a compromised device.** If an attacker controls the device or the page, the attacker can change the SDK or the evaluated values after verification. Enforce sensitive access decisions on your server.
- **Signing does not change authorization.** Your client token and targeting rules control which assignments a client receives. Signing proves only that Datadog produced the response.
- **Key compromise.** In Preview, Datadog does not send certificate revocation data. A party that holds a compromised key must also be on the network path to use it. If a signing certificate key is compromised, the exposure ends when the certificate expires, after at most 72 hours. If an intermediate or root key is compromised, Datadog publishes a security bulletin and an SDK update. Applications stay exposed until they ship that update, or until the compromised certificate expires.
- **The check starts at the Datadog edge.** Datadog signs responses at its edge network. The check covers the path from the Datadog edge to the SDK.
- **Signing applies to flag assignment responses only.** Exposure events and evaluation telemetry that the SDK sends to Datadog are not signed by this feature.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.rfc-editor.org/rfc/rfc9421
[2]: /feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests
[3]: /feature_flags/client/javascript/#limit-the-age-of-flags
[4]: /feature_flags/concepts/flag_key_obfuscation/
