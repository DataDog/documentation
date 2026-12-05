---
title: Verify Flag Responses with Response Signing
description: Verify that browser, iOS, and Android flag assignments come from Datadog and answer the current request. In required mode, response signing rejects tampered, spoofed, and replayed responses.
further_reading:
- link: "/feature_flags/client/"
  tag: "Documentation"
  text: "Client-Side Feature Flags"
- link: "/feature_flags/concepts/flag_key_obfuscation/"
  tag: "Documentation"
  text: "Flag Key Obfuscation"
algolia:
  tags: ['response tampering', 'origin attestation', 'response signing', 'response integrity', 'replay protection', 'signed flag assignments', 'man-in-the-middle', 'feature flags security', 'RFC 9421', 'HTTP message signatures']
---

{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="Response signing is in Preview" >}}
Feature Flags response signing is in Preview. To request access, contact <a href="https://www.datadoghq.com/support/">Datadog Support</a> or your account team.<br><br>The response signing SDK option is experimental. Its name and behavior can change before general availability.
{{< /callout >}}

Response signing verifies that each feature flag assignment response came from Datadog, was not changed in transit, and answers the current request. Without a check from the Datadog edge to the application, a client application cannot confirm these facts about a network response. In `required` mode, the SDK never uses a response that fails these checks. By default, it keeps the last verified values when a refresh fails. For kill switches and entitlement flags, also set `expireVerifiedFlags` or `maxStaleAge`.

With response signing, Datadog signs each response with ECDSA P-256. The signature uses a profile of [RFC 9421 HTTP Message Signatures][1]. The SDK verifies the signature against a pinned Datadog root certificate that ships inside the SDK. In `required` mode, this protects your flag assignments against tampered, spoofed, and replayed responses, and against responses moved from one request to another. `observe` mode only reports failures. Response signing is available in the iOS, Android, and browser (JavaScript) SDKs.

To [enable response signing](#enable-response-signing), you set one SDK option. You do not manage keys, certificates, or Datadog settings. Response signing does not encrypt traffic, which TLS still does, and it does not protect a compromised device or application. In the browser, it also does not protect against the device owner. See [Limits of response signing](#limits-of-response-signing). A flag proxy is not supported.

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

TLS encrypts the connection between the device and the server that terminates TLS. TLS alone does not prove to the application that the response body came from Datadog. A response can pass through components that terminate or re-establish TLS, for example:

- Corporate or network proxies that inspect TLS traffic.
- Content delivery and caching layers.
- Debugging proxies or network tools that a user installs and trusts on a device.

Any of these components can change a response, return a different response, or return an old response. The application cannot detect this without a check that is independent of the transport. This check is _origin attestation_: proof that Datadog produced this exact response for this exact request.

### Threats and protections

The following table lists the threats to flag assignment responses and the protection that response signing gives for each threat in `required` mode. In `observe` mode, the SDK reports these failures but uses the response. In the browser, a party that can change your page scripts, such as a TLS-inspecting proxy, can also remove the check. See [Limits of response signing](#limits-of-response-signing).

| Threat | Example | Protected | How |
| --- | --- | --- | --- |
| Changed response | A TLS-inspecting network proxy changes a flag value from `false` to `true`. | Yes | The signature covers the exact response body, the HTTP status, and each response header that affects flag values. A change of one byte causes verification to fail. |
| Spoofed response | A server that is not Datadog returns its own flag assignments. | Yes | The SDK accepts only a signature from a Datadog certificate that leads to a root built into the SDK. |
| Replayed response | An attacker stores a valid response and returns it later. | Yes | Each request carries a new random value that the signature covers, and each signature expires after at most 5 minutes. |
| Response for a different request | An attacker returns a valid response for a different user, client token, or URL. | Yes | The signature covers the request URL, the request body, the client token, and the request headers that select flag assignments. |
| Removed signature | An attacker removes the signature so that the SDK accepts an unsigned response. | Yes | The SDK rejects a response that has no signature. It does not retry without signing. |
| Blocked refresh | An attacker blocks new responses so that the application keeps old flag values. | Partly | The attacker cannot change the values. By default, after the signature expires, the SDK serves the last verified flags in a stale state, with no time limit. An attacker can keep a kill switch at its last verified value. To use default values instead, enable `expireVerifiedFlags`, or set `maxStaleAge`. See [Signature expiry](#signature-expiry). |
| Eavesdropping | A network observer reads flag values. | Not by signing | TLS encrypts the traffic. Signing does not encrypt. |
| Inspection by the device owner | The user reads flag values in the browser developer tools. | No | The device owner can always read data that the application receives. Do not put secrets in client-side flag values. |
| Changed application code (browser) | A user changes the SDK script or the page, for example with browser developer tools or a debugging proxy. | No | In the browser, the SDK reaches the page over the network. A party that can change scripts can remove the check. iOS and Android ship the SDK inside the store-signed app. |
| Compromised device or application | Malware or a modified application changes values after verification. | No | Signing protects data in transit. It cannot protect an application whose code an attacker controls. Enforce sensitive decisions on your server. |

## How response signing works

Response signing adds origin attestation to every flag assignment response. When you enable response signing, the SDK verifies three properties before it uses a response:

- **Origin**: Datadog produced the response.
- **Integrity**: Nobody changed the response, or the parts of the request that select the flag assignments.
- **Request binding**: The response answers this exact request. It is not a copy of an earlier response. Request binding does not mean that the values in use are recent: see [Signature expiry](#signature-expiry).

In `required` mode, the SDK rejects a response that fails any of these checks, and your application does not receive unverified flag values. In `observe` mode, the SDK reports the failure but accepts the response.

### Trust model

Datadog signs each response with a short-lived certificate. Each SDK release contains the Datadog root certificates that it trusts. The SDK accepts a signature only from a certificate that Datadog issued for the Feature Flags flag endpoint and that leads to one of these roots. The SDK does not trust the device certificate store, and it does not accept a root from the network.

The SDK verifies the signature against the request that it sent and the response that it received. In `required` mode, it does this before it parses the flag assignments, so unverified data never reaches flag evaluation.

### Certificate rotation

Datadog issues new signing certificates and rotates them automatically. Each signing certificate is valid for at most 72 hours. Each response carries the certificates that the SDK needs, so rotation needs no SDK update and no application change. A device that was offline during several rotations can verify the next response.

Datadog generates each signing key at its edge network, and the signing key does not leave the edge. Datadog keeps the keys of the root and intermediate certificates separately from the edge. The intermediate certificates are valid for 1 year.

The built-in root certificates are valid for 20 years. An SDK version stops verifying responses after its built-in root certificate expires. After that time, `required` clients return default values. Keep the SDK in your application up to date, and plan for installed application versions that users do not update.

## Enable response signing

To enable response signing, set the response signing mode in the SDK configuration. Use the Datadog flag endpoint for your site. Datadog enables signing for your organization during Preview. You do not configure keys or certificates. Check the platform notes in the tab for your SDK, such as the initialization timeout and, in the browser, the CDN bundle.

{{< tabs >}}
{{% tab "Browser" %}}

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

`experimentalResponseSigning` accepts these options:

`mode`
: `'off'` (default), `'observe'`, or `'required'`. See [Modes](#modes).

`expireVerifiedFlags`
: `false` (default) or `true`. Applies to `'required'` mode only. See [Signature expiry](#signature-expiry).

In `'required'` mode, initialization waits for a verified response. The provider has no default initialization timeout, so a slow response delays the provider for as long as the request takes. To limit the wait, use `withTimeout` and `withRetry`. See [Set a timeout and retries for flag configuration requests][6].

If you set a custom `flagConfigurationFetch`, it must send the request without change and return the exact response bytes and headers.

At runtime, `DatadogProvider.responseSigningVersion` returns `1` in SDK versions that support response signing.

**Cross-origin headers**: The Datadog flag endpoint sends the CORS headers that response signing needs. If a component on the network path removes them, the browser cannot read the signature, and verification fails with `missing-proof` or `invalid-proof`.

**Verifier files with the CDN bundle**: In `'observe'` and `'required'` modes, the SDK loads the verifier code as a separate script file. If you install the SDK from npm, your bundler includes this file. If you use the CDN bundle, do these steps:

1. Serve the `chunks/` directory in the same directory as `datadog-openfeature-browser.js`.
1. Serve each SDK release from its own versioned directory. The chunk filenames contain a content hash, so a cached main file can request chunk files of its own release only.
1. If your page has a Content Security Policy without `strict-dynamic`, allow scripts from the chunk location.

The chunk loads without Subresource Integrity. An `integrity` attribute on the main script does not cover the verifier code.

If the verifier does not load within 5 seconds, `'required'` mode sends no assignment request and reports the reason `verifier-unavailable`. `'observe'` mode sends the request without signing. The SDK tries to load the verifier again on the next fetch.

{{% /tab %}}
{{% tab "iOS" %}}

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `dd-sdk-ios` version `X.Y.Z` or later. Set `experimentalResponseSigning` in the Flags configuration:

{{< code-block lang="swift" >}}
Flags.enable(with: .init(
    experimentalResponseSigning: .init(mode: .required)
))
{{< /code-block >}}

`ResponseSigningConfiguration` has these properties:

`mode`
: `.off` (default), `.observe`, or `.required`. See [Modes](#modes).

`expireVerifiedFlags`
: `false` (default) or `true`. Applies to `.required` mode only. See [Signature expiry](#signature-expiry).

In `.required` mode, the client has no cached flags at startup. If the first verified response takes longer than `initializationTimeout` (default: 5 seconds), the first `setEvaluationContext` call times out, and the client is in the error state until the response arrives. To avoid this, set a longer `initializationTimeout`. See [iOS advanced configuration][8].

{{% /tab %}}
{{% tab "Android" %}}

<!-- TODO: set the first SDK release version that includes response signing. -->
Response signing requires `dd-sdk-android-flags` version `X.Y.Z` or later. Set `experimentalResponseSigning` in the global Flags configuration. The response signing API is experimental and requires opt-in with `@OptIn(ExperimentalFlagsApi::class)`:

{{< code-block lang="kotlin" >}}
@OptIn(ExperimentalFlagsApi::class)
fun enableFlags() {
    val config = FlagsConfiguration.Builder()
        .experimentalResponseSigning(ResponseSigningMode.REQUIRED)
        .build()

    Flags.enable(config)
}
{{< /code-block >}}

`experimentalResponseSigning(mode)`
: `ResponseSigningMode.OFF` (default), `ResponseSigningMode.OBSERVE`, or `ResponseSigningMode.REQUIRED`. See [Modes](#modes).

`expireVerifiedFlags(enabled)`
: `false` (default) or `true`. Applies to `REQUIRED` mode only. This option is also experimental and requires the same opt-in. See [Signature expiry](#signature-expiry).

In `REQUIRED` mode, the client has no cached flags at startup. If the first verified response takes longer than `initializationTimeout` (default: 5 seconds), the first `setEvaluationContext` call times out, and the client is in the error state until the response arrives. To avoid this, set a longer `initializationTimeout`. See [Android advanced configuration][9].

{{% /tab %}}
{{< /tabs >}}

### Modes

Each SDK has three modes. The default mode is `off`.

| Mode | Behavior on a supported Datadog flag endpoint | Behavior on other endpoints |
| --- | --- | --- |
| `off` | The SDK does not request or verify signatures. Requests and responses are the same as without this option. | Same as on a supported endpoint. |
| `observe` | The SDK requests a signature and verifies it. If verification fails, the SDK logs a warning on the device and uses the flags as unverified flags. | The SDK logs one warning and sends the ordinary request without signing. |
| `required` | The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response. | The SDK logs one error, sends no assignment request, and reports `unsupported-site` or `missing-anchor`. Evaluations return default values. In the browser, `missing-anchor` makes the provider constructor throw. |

Use `observe` to test signing in your application before you enforce it with `required`. Observe-mode failures appear only in the logs on each device. Before you switch to `required`, test on your own devices, or forward these warnings to your own logging in a test build. When you change the mode, the SDK does not reuse flags cached in the earlier mode, so evaluations return default values until the first response in the new mode. In `required` mode, the SDK never sends an unsigned request and never accepts unverified flags.

`maxStaleAge` is not a response signing option. It is an optional setting of the local flags cache, and it applies in all modes. See [Limit the age of stale flags](#limit-the-age-of-stale-flags).

### Proxies and custom endpoints

Response signing does not support a flag proxy or a custom flag endpoint, such as `flaggingProxy` in the browser, `customFlagsEndpoint` on iOS, or `useCustomFlagEndpoint` on Android. A proxy or custom endpoint has no entry in the built-in endpoint table. In `required` mode, the SDK sends no flag request to it. In the browser, the `DatadogProvider` constructor throws with the reason `missing-anchor`, so catch this error. On iOS and Android, the client enters its error state, and evaluations return default values. In `observe` mode, response signing stays off for it.

A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a signed header causes verification to fail. A redirect also causes the request to fail.

If you do not enable response signing, nothing changes. The SDK sends the same requests and receives the same responses as before.

### Confirm that response signing works

1. Inspect the network traffic of a test client. In the browser, open the developer tools and select the **Network** tab. On iOS and Android, use a network inspector, or route a test device through an HTTPS debugging proxy that you trust. The proxy must forward traffic without change. Do not use proxy features that rewrite requests or responses.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature` header.
1. Confirm that the response includes the `Signature` header.
1. Confirm that the logs show no `Flag response signing failed` message. In `observe` mode, the client is ready also when verification fails.
1. Confirm that the client is in the ready state and that flag evaluations return assigned values.

The SDKs write response signing warnings and errors to the browser console, the Xcode console, or Logcat. On iOS, set `Datadog.verbosityLevel = .warn` or a lower level to see them. On Android, set `Datadog.setVerbosity(Log.WARN)` or a lower level.

## Verification failures

In `required` mode, the SDK rejects a response if any check fails. In `observe` mode, the SDK reports the same verification failures but accepts the response. The SDK reports each verification failure with a reason code. A redirect is different: when response signing is on, a redirected request fails in both modes, as a request failure without a reason code. All three SDKs use the same reason codes. Only the browser SDK reports `verifier-unavailable`.

| Reason code | Meaning | What to check |
| --- | --- | --- |
| `missing-proof` | The response has no signature headers. | A proxy or CDN removed the signature headers, or Datadog did not enable response signing for your organization. |
| `invalid-proof` | The signature headers are present but not valid. | A proxy or CDN changed the response headers. |
| `invalid-certificate` | The signing certificate is not a valid Datadog Feature Flags certificate for this endpoint. | The response did not come from Datadog, or the network intercepts TLS. Contact Datadog Support. |
| `invalid-signature` | The signature does not match the request and the response. | The request or the response changed in transit. |
| `expired-proof` | The signature or a certificate is not valid at the device time. See [Device clock](#device-clock). | Check the device clock. If the clock is correct, contact Datadog Support. |
| `response-too-large` | The response body is larger than the size limit for signed responses. | Contact Datadog Support. |
| `unsupported-request` | The SDK cannot sign this request. | Use the default flags endpoint and request options. |
| `unavailable-crypto` | The platform cryptography API is not available. | Browser: use a secure (HTTPS) context. Mobile: use a supported OS version. |
| `missing-anchor` | The SDK has no trusted root for this endpoint. In the browser, in `required` mode, the provider constructor throws, and no `PROVIDER_ERROR` event is emitted. | Use the Datadog flag endpoint for your site, without a flag proxy or a custom flag endpoint. |
| `unsupported-site` | This SDK release does not support response signing on this Datadog site. | Check that your Datadog site supports response signing. Update the SDK. |
| `verifier-unavailable` | Browser only. The SDK could not load its verifier code. | With the CDN bundle, serve the `chunks/` directory and let the page load scripts from it. See [Enable response signing](#enable-response-signing). |

The SDKs log each failure once for each reason code and check, in this format:

```text
Flag response signing failed (<code>): <what failed>. <fix hint>.
```

In `required` mode, the message is an error. In `observe` mode, the message is a warning and ends with "Flags are not verified." Error messages do not contain the client token, the evaluation context, the response, or certificate data.

When the SDK rejects a response, it does not apply the response. The SDK does not retry the request without signing. In `required` mode, an attacker cannot force the SDK to use unsigned responses. An attacker can still block responses, and evaluations then return default values or stale verified flags.

### How each SDK reports failures

To get the reason code, read the typed value, not the message. The message text can change.

{{< tabs >}}
{{% tab "Browser" %}}

- When a signing failure makes initialization or a context change fail, the OpenFeature SDK emits one `PROVIDER_ERROR` event. The event message contains the verification failure message. OpenFeature can add a prefix to the message. This event has no error code and no metadata, because the OpenFeature SDK copies only the message. Do not filter signing failures on `errorCode`.
- If no verified assignments are available for the evaluation context, evaluations return the default value with reason `ERROR`, error code `GENERAL`, and the same message. The evaluation details also contain the reason code in `flagMetadata.responseSigningFailureReason`.
- The type `ResponseSigningFailureReason`, exported from `@datadog/openfeature-browser`, lists the codes.
- A `PROVIDER_ERROR` event can come from three sources. A failed initialization or context change has the message only. A signature expiry with `expireVerifiedFlags: true` has error code `GENERAL` and `metadata.responseSigningFailureReason`. A `maxStaleAge` expiry has error code `GENERAL` and no reason code.
- In `'observe'` mode, verification failures do not emit provider errors or change evaluation reasons. The SDK writes a warning to the browser console the first time it sees each reason code. On an unsupported site, the SDK writes one different warning.

{{% /tab %}}
{{% tab "iOS" %}}

- The evaluation context completion returns `FlagsError.responseSigningFailed(reason:)`. `reason` is a `Flags.ResponseSigningFailureReason` value, such as `.invalidSignature`. Its `rawValue` is the reason code, such as `invalid-signature`. `responseSigningFailed` and `ResponseSigningFailureReason` are part of the experimental API.
- On an endpoint without signing support, `.required` mode puts the client in its error state and returns `FlagsError.responseSigningFailed(reason: .unsupportedSite)` on every fetch.

{{% /tab %}}
{{% tab "Android" %}}

- The client state changes to `FlagsClientState.Error` with a `FlagsResponseSigningException`. Read it in a state listener. See [Observe direct client state changes][7]. With OpenFeature, the provider emits `ProviderError`. Its `reason` property is a `ResponseSigningFailureReason` value, such as `ResponseSigningFailureReason.INVALID_SIGNATURE`. `reason.code` is the reason code, such as `invalid-signature`. A signing failure is not reported as a network error. `FlagsResponseSigningException` and `ResponseSigningFailureReason` are part of the experimental API.
- If no verified assignments are available for the evaluation context, the client state is `Error`.

{{% /tab %}}
{{< /tabs >}}

### Flags in required mode

In `required` mode, the SDK keeps verified flag assignments in memory only. It does not read or write flag data on disk. In the browser, the provider also does not use the persistent cache or `initialFlagsConfiguration`.

- Before the first verified response, and after an app restart or page reload, flag evaluations return the default value that your code supplies.
- After a change to the evaluation context, evaluations return default values until a verified response for the new context arrives.
- In these cases, the evaluation details report an error, and the provider reports an error state. A new verified response restores the ready state.
- When a refresh fails, also because of a verification failure, and the SDK has usable verified flags for the same evaluation context, the SDK continues to serve them. The provider reports a stale state, not an error state. If `expireVerifiedFlags` is `true`, this fallback stops when the signature of those flags expires. The stale state also follows a normal signature expiry, so it does not by itself show a failure. To detect verification failures, monitor the logged reason codes, not only the error state.

In `required` mode, the SDK never uses unverified data. When it cannot verify a response, it serves verified flags for the same context when it has them, and your default values in all other cases. By default, it keeps serving those verified flags for as long as refreshes fail. For kill switches and entitlement flags, set `expireVerifiedFlags` to `true` or set `maxStaleAge`. Choose default values that are safe for your application.

In `required` mode, flag delivery depends on response signing. If Datadog does not sign a response, the SDK rejects it, and the application gets stale verified flags or default values.

### Device clock

Verification uses the device clock. A device clock that is wrong by more than 30 seconds can cause `expired-proof` failures. To limit the effect of a clock that is set back, the SDK never uses a time earlier than a fixed time in the SDK release or the issue time of the latest verified response.

For these checks, the SDK stores small response signing values on the device, such as the issue time of the latest verified response. These values contain no flag data, and they can stay after an app restart. iOS stores them in the Keychain, Android in SharedPreferences, and the browser in `localStorage`.

## Signature expiry

Each signature expires at most 5 minutes after Datadog issues it. It can expire sooner. In `required` mode, the `expireVerifiedFlags` option sets what the SDK does when the signature of the last verified response expires:

- `expireVerifiedFlags` is `false` (default): The SDK continues to serve the last verified flags. The provider reports a stale state. The SDK does not fetch again by itself. If you set `maxStaleAge`, the SDK stops serving the flags when they are older than `maxStaleAge`. See [Limit the age of stale flags](#limit-the-age-of-stale-flags).
- `expireVerifiedFlags` is `true`: The SDK stops serving the verified flags at the expiry time. The provider reports an error state, and evaluations return default values.

In both settings, a new verified response restores the ready state. The SDK detects expiry with a timer at the expiry time and with a check at each flag read.

| SDK | Stale state (default) | Error state (`expireVerifiedFlags` is `true`) |
| --- | --- | --- |
| Browser | Status `STALE`, one `PROVIDER_STALE` event. | Status `ERROR`, one `PROVIDER_ERROR` event with error code `GENERAL` and `metadata.responseSigningFailureReason` set to `expired-proof`. Evaluations have reason `ERROR` and the same code in `flagMetadata.responseSigningFailureReason`. |
| iOS | Client state `stale`. | Client state `error`. |
| Android | `FlagsClientState.Stale`. The OpenFeature provider emits `PROVIDER_STALE`. | `FlagsClientState.Error`. |

<div class="alert alert-warning">With the default setting, a network attacker who blocks refreshes can keep the flags at their last verified values. The attacker cannot change the values. Response signing shows that Datadog sent these values. It does not show that the values are recent. If your application must use default values instead of old verified values, set <code>expireVerifiedFlags</code> to <code>true</code>, or set <code>maxStaleAge</code>.</div>

### Fetch again before expiry

No SDK fetches flag assignments again when a signature expires. With the default setting, a `required` client changes to the stale state when it detects that the signature expired. If you set `expireVerifiedFlags` to `true`, the SDK must receive and verify a new response before the signature expires. Otherwise, evaluations return default values. To get a new verified response, set the evaluation context again with the current context. Each call starts a new fetch, also when the context does not change.

{{< tabs >}}
{{% tab "Browser" %}}

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(OpenFeature.getContext());
{{< /code-block >}}

{{% /tab %}}
{{% tab "iOS" %}}

{{< code-block lang="swift" >}}
try await flagsClient.setEvaluationContext(evaluationContext)
{{< /code-block >}}

{{% /tab %}}
{{% tab "Android" %}}

{{< code-block lang="kotlin" >}}
FlagsClient.get().setEvaluationContext(evaluationContext)
{{< /code-block >}}

If you use OpenFeature, `OpenFeatureAPI.setEvaluationContext` with an unchanged context does not start a fetch. Call `setEvaluationContext` on the `FlagsClient` that you passed to the OpenFeature provider. The example uses the default client. Pass a Datadog `EvaluationContext` with the same targeting key and the same attributes as the OpenFeature context. A different context is a context change, and evaluations return default values until its response arrives. To change the context, continue to use `OpenFeatureAPI.setEvaluationContext`.

{{% /tab %}}
{{< /tabs >}}

If you set `expireVerifiedFlags` to `true`, fetch again before the signature expires. Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Limit the age of stale flags

`maxStaleAge` is an optional setting of the local flags cache in each SDK. It is not a response signing option, and it applies in all response signing modes, including `off`. By default, there is no limit.

If you set `maxStaleAge`, the SDK does not serve flags that are older than `maxStaleAge`. Evaluations then return default values until a new response arrives.

Set `maxStaleAge` if a network component, such as a proxy, can block flag refreshes. Without a limit, this component can keep old flag values in use for as long as it blocks refreshes. Response signing cannot detect a blocked refresh, because there is no new response to verify. For the setting on each platform, see the [iOS][2], [Android][3], and [JavaScript][4] client setup pages.

## Limits of response signing

- **In the browser, signing does not protect against the device owner.** A party that can change your page scripts, such as a TLS-inspecting proxy or a debugging proxy, can also remove the check. In the browser, signing protects mainly against components that change API responses but not page scripts, and against accidental changes to responses. Do not use client-side flags as the only control for entitlements or security kill switches. Enforce them on your server.
- **Signing does not encrypt responses.** TLS encrypts the traffic. Signing adds a check on top of TLS.
- **Signing does not hide flag values.** The device owner can read the assignments, the flag values, and the signature. Do not put secrets in client-side flag values. To reduce readable flag names in responses, see [Flag Key Obfuscation][5].
- **Signing does not protect a compromised device.** If an attacker controls the device or the application process, the attacker can change the application code, the SDK, or the evaluated values after verification. Enforce sensitive access decisions on your server.
- **Signing does not change authorization.** Your client token and targeting rules control which assignments a client receives. Signing proves only that Datadog produced the response.
- **Key compromise.** In Preview, Datadog does not send certificate revocation data. A party that holds a compromised key must also be on the network path to use it. If a signing certificate key is compromised, the exposure ends when the certificate expires, after at most 72 hours. If an intermediate or root key is compromised, Datadog publishes a security bulletin and an SDK update. Installed applications stay exposed until they ship that update, or until the compromised certificate expires.
- **The check starts at the Datadog edge.** Datadog signs responses at its edge network. The check covers the path from the Datadog edge to the SDK.
- **Signing applies to flag assignment responses only.** Exposure events, evaluation telemetry, and response signing telemetry that the SDK sends to Datadog are not signed by this feature.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.rfc-editor.org/rfc/rfc9421
[2]: /feature_flags/client/ios/#limit-the-age-of-stale-flags
[3]: /feature_flags/client/android/#limit-the-age-of-stale-flags
[4]: /feature_flags/client/javascript/#limit-the-age-of-stale-flags
[5]: /feature_flags/concepts/flag_key_obfuscation/
[6]: /feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests
[7]: /feature_flags/client/android/#observe-direct-client-state-changes
[8]: /feature_flags/client/ios/#advanced-configuration
[9]: /feature_flags/client/android/#advanced-configuration
