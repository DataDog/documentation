---
title: Verify Flag Responses with Response Signing
description: Protect browser, iOS, and Android flag assignments from response tampering, replay, and spoofing. Response signing uses RFC 9421 HTTP Message Signatures to give each response cryptographic origin attestation from Datadog.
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

Response signing verifies that each feature flag assignment response came from Datadog, was not changed in transit, and answers the current request. Without a check from the Datadog edge to the application, a client application cannot confirm these facts about a network response.

With response signing, Datadog signs each response with ECDSA P-256. The signature uses a profile of [RFC 9421 HTTP Message Signatures][1]. The SDK verifies the signature against a pinned Datadog root certificate that ships inside the SDK. In `required` mode, this protects your flag assignments against tampered, spoofed, and replayed responses, and against responses moved from one request to another. `observe` mode only reports failures. Response signing is available in the iOS, Android, and browser (JavaScript) SDKs.

To [enable response signing](#enable-response-signing), you set one SDK option. You do not manage keys, certificates, or Datadog settings. Response signing does not encrypt traffic, which TLS still does, and it does not protect a compromised device or application. In the browser, it also does not protect against the device owner. See [Limits of response signing](#limits-of-response-signing). A flag proxy is not supported.

## Key terms

Response tampering
: A change to a response after the server sends it and before the application uses it.

Origin attestation
: Cryptographic proof of which party produced a response. With response signing, the proof shows that Datadog produced the response.

HTTP message signature
: A signature over selected parts of an HTTP request and response, as defined in RFC 9421. Each selected part is a _covered component_. The covered components and the signature parameters together make the _signature base_, which is the text that Datadog signs.

Replay
: The delivery of a valid earlier response in place of the response to the current request.

Nonce
: A random, single-use value. The SDK creates a new nonce for each request. The signature covers the nonce, so a signature for one request is not valid for another.

Pinned root
: A root certificate that the SDK contains and trusts. The SDK does not accept a root from the network or from the device certificate store.

## Response tampering and origin attestation

Client-side feature flags control application behavior, such as which features are visible, which code paths run, and which experiment variant a user sees. The SDK receives these flag assignments from Datadog in an HTTPS response.

TLS encrypts the connection between the device and the server that terminates TLS. TLS alone does not prove to the application that the response body came from Datadog. A response can pass through components that terminate or re-establish TLS, for example:

- Corporate or network proxies that inspect TLS traffic.
- Content delivery and caching layers.
- Debugging proxies or network tools that a user installs and trusts on a device.

Any of these components can change a response, return a different response, or return an old response. The application cannot detect this without a check that is independent of the transport. This check is _origin attestation_: proof that Datadog produced this exact response for this exact request.

### Threats and protections

The following table lists the threats to flag assignment responses and the protection that response signing gives for each threat in `required` mode. In `observe` mode, the SDK reports these failures but uses the response.

| Threat | Example | Protected | How |
| --- | --- | --- | --- |
| Changed response body | A TLS-inspecting network proxy changes a flag value from `false` to `true`. | Yes | The signature covers a SHA-256 digest of the exact response body. A change of one byte causes verification to fail. |
| Spoofed response | A server that is not Datadog returns its own flag assignments. | Yes | Only a certificate chain that leads to the pinned Datadog root is accepted. The attacker does not have a Datadog signing key. |
| Replayed response | An attacker stores a valid response and returns it later. | Yes | The signature covers the nonce of the current request and an expiry time of at most 5 minutes. |
| Response for a different request | An attacker returns a valid response for a different user, client token, or URL. | Yes | The signature covers the request method, host, path, query, a digest of the request body, the client token, and each allowed request header that the SDK sends. See [Covered components](#covered-components). |
| Changed response header | A proxy adds or removes the `DD-Flag-Selection-Ignored` header. | Yes | The signature covers the response status, `content-type`, and `DD-Flag-Selection-Ignored` when Datadog sends it. The SDK uses `DD-Flag-Selection-Ignored` only when the signature covers it. |
| Blocked refresh | An attacker blocks new responses so that the application keeps old flag values. | Partly | The attacker cannot change the values. By default, after the signature expires, the SDK serves the last verified flags in a stale state. To use default values when the signature expires, enable the `expireVerifiedFlags` option. To limit how long the SDK serves old flags in all modes, set `maxStaleAge`. See [Signature expiry](#signature-expiry) and [Limit the age of stale flags](#limit-the-age-of-stale-flags). |
| Removed signature | An attacker removes the signature headers so that the SDK accepts an unsigned response. | Yes | In `required` mode, the SDK rejects a response that has no signature. It does not retry without signing. |
| Misused certificate | An attacker uses a certificate from the same hierarchy that Datadog issued for a different service. | Yes | The leaf certificate must name the expected flag host. Datadog issues the Feature Flags intermediate certificate with a name constraint for the flag host, and the SDK enforces it. If a certificate lists key purposes, the leaf must include code signing. |
| Eavesdropping | A network observer reads flag values. | Not by signing | TLS encrypts the traffic. Signing does not encrypt. |
| Inspection by the device owner | The user reads flag values in the browser developer tools. | No | The device owner can always read data that the application receives. Do not put secrets in client-side flag values. |
| Changed application code (browser) | A user who trusts their own debugging proxy, or uses browser developer tools, changes the SDK script or the page. | No | In the browser, the SDK and its pinned root reach the page over the network. A party that can change scripts can remove the check. iOS and Android ship the SDK inside the store-signed app, so a proxy cannot change it. |
| Compromised device or application | Malware or a modified application changes values after verification. | No | Signing protects data in transit. It cannot protect an application whose code an attacker controls. Enforce sensitive decisions on your server. |

## How response signing works

Response signing adds origin attestation to every flag assignment response. When you enable response signing, the SDK verifies three properties before it uses a response:

- **Origin**: Datadog produced the response.
- **Integrity**: Nobody changed the response body, the covered response headers, or the covered parts of the request. See [Covered components](#covered-components).
- **Freshness**: The response answers this exact request. It is not a copy of an earlier response.

In `required` mode, the SDK rejects a response that fails any of these checks, and your application does not receive unverified flag values. In `observe` mode, the SDK reports the failure but accepts the response.

### Trust model

Response signing uses a public key infrastructure (PKI). A PKI is a hierarchy of certificates. Each certificate is signed by the certificate above it. The SDK trusts only the top certificate, the root. It accepts a lower certificate only when an unbroken chain of signatures connects it to that root.

- **Pinned root**: Each SDK release contains the Datadog root certificates for the Datadog sites that it supports. The SDK does not trust the device certificate store. It does not download trust anchors from the network. A response can never supply its own root.
- **Intermediate certificates**: The root signs one or more intermediate certificates. The last one is the Feature Flags intermediate certificate. Datadog uses intermediates to issue signing certificates, so that the root key is not used for request traffic. The Feature Flags intermediate has a critical name constraint. It can issue certificates only for the flag host, `ff-cdn.<site>`.
- **Leaf certificates**: The Feature Flags intermediate issues a short-lived leaf certificate. Datadog signs flag assignment responses with the leaf private key. The leaf key is an ECDSA P-256 key, and signatures use SHA-256.
- **Host name and purpose**: Each leaf certificate contains the host name `ff-cdn.<site>` and the code-signing extended key usage (EKU). An EKU is a certificate field that limits what a certificate can be used for. The SDK rejects a leaf that does not contain the expected host name. It also rejects a leaf that lists key purposes without code signing. The flag requests go to `preview.ff-cdn.<site>`, which is in the name constraint of `ff-cdn.<site>`.
- **Built-in endpoint table**: The SDK takes the expected host name and the pinned roots from a table in the SDK, with one entry for each Datadog flag endpoint. A flag endpoint that is not in the table has no trusted root. See [Proxies and custom endpoints](#proxies-and-custom-endpoints).

### Request and verification flow

When response signing is enabled, each flag assignment request follows these steps:

1. Your application asks the SDK for flag assignments.
1. The SDK creates a random 16-byte nonce for this request.
1. The SDK sends the assignment request over HTTPS with these headers:
   - `Accept-Signature`: asks for a signature with the label `feature-flags`. It lists the required covered components, and it contains the nonce, the algorithm `ecdsa-p256-sha256`, and the tag `datadog.feature-flags.precomputed-assignments.v1`.
   - `Content-Digest`: the SHA-256 digest of the exact request body.
   - `x-dd-feature-flags-signing`: the signing profile and the pinned roots that the SDK accepts, in the format `profiles=("feature-flags-v1"), anchors=(:<root>:)`. `<root>` is the base64 SHA-256 digest of the root public key (SPKI).
1. Datadog checks the request digest and computes the flag assignments.
1. Datadog builds the signature base from the covered components and signs it with the current leaf key.
1. Datadog returns the response with these headers:
   - `Signature-Input`: the covered components and the signature parameters (`created`, `expires`, `nonce`, `keyid`, `alg`, and `tag`).
   - `Signature`: the ECDSA P-256 signature.
   - `x-datadog-feature-flags-content-digest`: the SHA-256 digest of the response body.
   - `x-datadog-feature-flags-signing-certificate`: the leaf certificate.
   - `x-datadog-feature-flags-signing-chain`: one to three intermediate certificates.
1. The SDK builds its own signature base from the request that it sent and from the response that it received. It never uses a signature base from the server.
1. The SDK verifies the certificate chain: leaf, then each intermediate, then the pinned root. It checks each certificate signature, the validity dates of each certificate, the name constraints, the leaf host name, and the key purposes.
1. The SDK verifies the response digest and the signature. The SDK rejects a second encoding of the same signature (a "high-S" signature).
1. The SDK checks the signature times. A signature is valid for at most 5 minutes after Datadog issues it.
1. If all checks pass, the SDK parses the response and makes the flag values available to your application. If a check fails in `required` mode, the SDK rejects the response. In `observe` mode, the SDK reports the failure and uses the response. See [Verification failures](#verification-failures).

The SDK verifies the response before it parses the assignments. In `required` mode, unverified data never reaches flag evaluation.

The `Accept-Signature` header asks for a signature. The `x-dd-feature-flags-signing` header tells Datadog which profile and which pinned roots the SDK accepts.

### Covered components

The signature covers these parts of the request:

- The method, host, path, and query (`@method`, `@authority`, `@path`, and `@query`).
- The request body digest (`content-digest`).
- The client token (`dd-client-token`).
- Each of these request headers that the request contains: `authorization`, `content-type`, `dd-application-id`, `dd-assignment-token`, `dd-service`, `x-rkyv`, and `x-dd-feature-flags-capabilities`.

The signature covers these parts of the response:

- The status code (`@status`).
- The `content-type` header.
- The response body digest (`x-datadog-feature-flags-content-digest`).
- The leaf certificate and the intermediate certificates.
- The `DD-Flag-Selection-Ignored` header, when Datadog sends it.

The SDK rejects a response if the signature does not cover each listed request header that the SDK sent. The SDK ignores `DD-Flag-Selection-Ignored` if the signature does not cover it. The signature does not cover request headers outside this list, for example `traceparent` and `x-dd-feature-flags-signing`.

A proxy or CDN that changes, adds, removes, splits, or joins a covered header causes verification to fail.

When Datadog does not sign a response, it can send the `x-datadog-feature-flags-signing-skipped` header with a reason. This header is not signed. The SDKs report its value in debug logs and in `observe` mode telemetry, but they never act on it.

### Certificate rotation

Leaf certificates are short-lived. Each leaf certificate is valid for at most 72 hours. The SDK rejects a leaf certificate with a validity period longer than 72 hours and 5 minutes. Datadog issues new leaf certificates and rotates them automatically before they expire.

Each response carries its own leaf certificate and intermediate chain. The SDK pins only the root. It does not pin or store leaf or intermediate certificates. As a result:

- A leaf rotation needs no SDK update and no application change.
- An intermediate rotation under the same root needs no SDK update.
- A device that was offline during several rotations can verify the next response without a record of earlier certificates.

An SDK version stops verifying responses after its pinned root certificate expires.

## Enable response signing

To enable response signing, set the response signing mode in the SDK configuration. Use the Datadog flag endpoint for your site. Datadog enables signing for your organization during Preview. No other configuration is necessary, except for the browser CDN bundle. You do not configure keys or certificates.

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

In `'required'` mode, initialization waits for a verified response. The provider has no default initialization timeout, so a slow response delays the provider for as long as the request takes.

If you set a custom `flagConfigurationFetch`, it must send the request without change and return the exact response bytes and headers.

At runtime, `DatadogProvider.responseSigningVersion` returns `1` in SDK versions that support response signing.

**Cross-origin headers**: The browser reads only the response headers that the server exposes with CORS. The Datadog flag endpoint sends the necessary CORS headers, so you do not configure them. If a component on the network path removes them, verification fails. The request and the response need these headers:

- `Access-Control-Allow-Headers` must contain `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing`.
- `Access-Control-Expose-Headers` must contain `Signature-Input`, `Signature`, `x-datadog-feature-flags-content-digest`, `x-datadog-feature-flags-signing-certificate`, `x-datadog-feature-flags-signing-chain`, `x-datadog-feature-flags-signing-skipped`, and `DD-Flag-Selection-Ignored`.

If a header is not exposed, the SDK cannot read it. The response then fails with `missing-proof` or `invalid-proof`.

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
: `false` (default) or `true`. Applies to `REQUIRED` mode only. See [Signature expiry](#signature-expiry).

{{% /tab %}}
{{< /tabs >}}

### Modes

Each SDK has three modes. The default mode is `off`.

| Mode | Behavior on a supported Datadog flag endpoint | Behavior on other endpoints |
| --- | --- | --- |
| `off` | The SDK does not request or verify signatures. Requests and responses are the same as without this option. | Same as on a supported endpoint. |
| `observe` | The SDK requests a signature and verifies it. If verification fails, the SDK logs a warning, sends telemetry, and uses the flags as unverified flags. | The SDK logs one warning and sends the ordinary request without signing. |
| `required` | The SDK requests a signature and uses only verified responses. If verification fails, the SDK rejects the response. | The SDK logs one error, sends no assignment request, and reports `unsupported-site` or `missing-anchor`. Evaluations return default values. In the browser, `missing-anchor` makes the provider constructor throw. |

Use `observe` to test signing in your application before you enforce it with `required`. In `required` mode, the SDK never sends an unsigned request and never accepts unverified flags.

`maxStaleAge` is not a response signing option. It is an optional setting of the local flags cache, and it applies in all modes. See [Limit the age of stale flags](#limit-the-age-of-stale-flags).

### Proxies and custom endpoints

Response signing does not support a flag proxy or a custom flag endpoint, such as `flaggingProxy` in the browser, `customFlagsEndpoint` on iOS, or `useCustomFlagEndpoint` on Android. A proxy or custom endpoint has no entry in the built-in endpoint table. In `required` mode, the SDK fails closed for it and sends no flag request. In the browser, the `DatadogProvider` constructor throws with the reason `missing-anchor`, so catch this error. On iOS and Android, the client enters its error state, and evaluations return default values. In `observe` mode, response signing stays off for it.

A network proxy that forwards requests and responses without change does not affect verification. A proxy that changes the response body or a covered header causes verification to fail. A redirect also causes the request to fail.

If you do not enable response signing, nothing changes. The SDK sends the same requests and receives the same responses as before.

### Confirm that response signing works

1. Inspect the network traffic of a test client. In the browser, open the developer tools and select the **Network** tab. On iOS and Android, use a network inspector, or route a test device through an HTTPS debugging proxy that you trust. The proxy must forward traffic without change. Do not use proxy features that rewrite requests or responses.
1. Find the flag assignment request.
1. Confirm that the request includes the `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing` headers.
1. Confirm that the response includes the `Signature-Input`, `Signature`, and `x-datadog-feature-flags-signing-chain` headers.
1. Confirm that the client is in the ready state and that flag evaluations return assigned values.

The SDKs write response signing warnings and errors to the browser console, the Xcode console, or Logcat. On iOS, set `Datadog.verbosityLevel = .debug` to see them. On Android, set `Datadog.setVerbosity(Log.WARN)` or a lower level.

## Verification failures

In `required` mode, the SDK rejects a response if any check fails. In `observe` mode, the SDK reports the same verification failures but accepts the response. The SDK reports each verification failure with a reason code. A redirect is different: when response signing is on, a redirected request fails in both modes, as a request failure without a reason code. All three SDKs use the same reason codes. Only the browser SDK reports `verifier-unavailable`.

| Reason code | Meaning | What to check |
| --- | --- | --- |
| `missing-proof` | The response has no signature headers. | A proxy or CDN removed the signature headers, or Datadog did not enable response signing for your organization. |
| `invalid-proof` | The signature headers are present but not valid. | A proxy or CDN changed the response headers. |
| `invalid-certificate` | The certificate chain does not lead to the pinned Datadog root, or a certificate rule fails. For example, the leaf does not contain the expected flag host name, the leaf lists key purposes without code signing, or the leaf host name is outside a name constraint. | The response did not come from Datadog, or the network intercepts TLS. Contact Datadog Support. |
| `invalid-signature` | The signature does not match the request and the response. | The response body, or a covered request header or response header, changed in transit. |
| `expired-proof` | A signature time check failed. For example, the signature is expired, its issue time is more than 30 seconds after the check time, its window ends at or before its issue time or is longer than 5 minutes, or a certificate does not cover the check time or the signature window. See [Device clock](#device-clock). | Check the device clock. If the clock is correct, contact Datadog Support. |
| `response-too-large` | The response body is larger than the size limit for signed responses. | Contact Datadog Support. |
| `unsupported-request` | The SDK cannot sign this request. | Use the default flags endpoint and request options. |
| `unavailable-crypto` | The platform cryptography API is not available. | Browser: use a secure (HTTPS) context. Mobile: use a supported OS version. |
| `missing-anchor` | The SDK has no trusted root for this endpoint. In the browser, in `required` mode, the provider constructor throws, and no `PROVIDER_ERROR` event is emitted. | Use the Datadog flag endpoint for your site, without a flag proxy or a custom flag endpoint. |
| `unsupported-site` | This SDK release does not support response signing on this Datadog site. | Check that your Datadog site supports response signing. Update the SDK. |
| `revoked-certificate` | Draft check, in all three SDKs. The leaf certificate starts before the leaf floor: a minimum start time that an earlier verified response set for this pinned root. The SDK stores the leaf floor on the device. Datadog does not send the leaf floor yet. In the browser, the message is `Response signing: revoked-certificate`. | Contact Datadog Support. |
| `verifier-unavailable` | Browser only. The SDK could not load its verifier code. | With the CDN bundle, serve the `chunks/` directory and let the page load scripts from it. See [Enable response signing](#enable-response-signing). |

The SDKs log each failure once for each reason code and check, in this format (except `revoked-certificate` in the browser):

```text
Flag response signing failed (<code>): <what failed>. <fix hint>.
```

In `required` mode, the message is an error. In `observe` mode, the message is a warning and ends with "Flags are not verified." Debug logs and telemetry also contain a rule code that identifies the check that failed. Error messages do not contain the client token, the evaluation context, the response, or certificate data.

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

- The fetch fails with `FlagsResponseSigningException`. Its `reason` property is a `ResponseSigningFailureReason` value, such as `ResponseSigningFailureReason.INVALID_SIGNATURE`. `reason.code` is the reason code, such as `invalid-signature`. A signing failure is not reported as a network error. `FlagsResponseSigningException` and `ResponseSigningFailureReason` are part of the experimental API.
- If no verified assignments are available for the evaluation context, the client state is `Error`.

{{% /tab %}}
{{< /tabs >}}

### Flags in required mode

In `required` mode, the SDK keeps verified flag assignments in memory only. It does not read or write flag data on disk. In the browser, the provider also does not use the persistent cache or `initialFlagsConfiguration`.

- Before the first verified response, and after an app restart or page reload, flag evaluations return the default value that your code supplies.
- After a change to the evaluation context, evaluations return default values until a verified response for the new context arrives.
- In these cases, the evaluation details report an error, and the provider reports an error state. A new verified response restores the ready state.
- When a refresh fails, also because of a verification failure, and the SDK has usable verified flags for the same evaluation context, the SDK continues to serve them. The provider reports a stale state, not an error state. If `expireVerifiedFlags` is `true`, this fallback stops when the signature of those flags expires. The stale state also follows a normal signature expiry, so it does not by itself show a failure. To detect verification failures, monitor the logged reason codes, and on iOS and Android the telemetry, not only the error state.

In `required` mode, the SDK fails closed: when it cannot verify a response, it does not use unverified data. It serves verified flags for the same context when it has them, and your default values in all other cases. Choose default values that are safe for your application.

### Device clock

Verification uses the device clock. The SDK rejects a signature if its issue time is more than 30 seconds after the device time. It also rejects a signature if its expiry time is at or before the device time.

The device owner can set the device clock back. To limit this, the SDK never uses a time that is earlier than two floors:

- A build floor: a fixed time in each SDK release, at or before the release date.
- A high-water mark: the latest issue time of a verified response, stored for each pinned root.

A device clock that is set back cannot make a signature valid again if the signature expired before the high-water mark. It cannot make a certificate valid again if the certificate expired before the build floor. The SDK also records the device time at verification. If the device clock later reads more than 30 seconds earlier than that time, the SDK treats the signature as expired.

For these checks, the SDK stores small response signing values on the device for each pinned root, such as the high-water mark and the leaf floor. These values contain no flag data, and they can stay after an app restart. iOS stores them in the Keychain, Android in SharedPreferences, and the browser in `localStorage`.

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

<div class="alert alert-warning">With the default setting, a network attacker who blocks refreshes can keep the flags at their last verified values. The attacker cannot change the values. The guarantee is that Datadog verified the values once, not that they are fresh. If your application must use default values instead of old verified values, set <code>expireVerifiedFlags</code> to <code>true</code>, or set <code>maxStaleAge</code>.</div>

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

If you use OpenFeature, `OpenFeatureAPI.setEvaluationContext` with an unchanged context does not start a fetch. Call `setEvaluationContext` on the `FlagsClient` that the provider wraps, as in the example. Pass the Datadog `EvaluationContext` that matches the context that the provider already uses. To change the context, continue to use `OpenFeatureAPI.setEvaluationContext`.

{{% /tab %}}
{{< /tabs >}}

If you set `expireVerifiedFlags` to `true`, fetch again before the signature expires. Leave time for network latency. For example, fetch again every 2 minutes while the application is in use.

## Response signing behavior reference

The following table summarizes how response signing behaves in common situations.

| Topic | Behavior |
| --- | --- |
| Protocol | A Datadog profile of RFC 9421 HTTP Message Signatures. The request sends `Accept-Signature`, `Content-Digest`, and `x-dd-feature-flags-signing`. The response carries `Signature-Input`, `Signature`, a body digest, and the certificate headers. See [Request and verification flow](#request-and-verification-flow). |
| Replay attacks | Each request carries a new random nonce that the signature covers, and each signature expires at most 5 minutes after Datadog issues it. A stored response does not verify for a later request. See [Threats and protections](#threats-and-protections). |
| TLS certificate pinning | Pinning checks the server that terminates the TLS connection. Response signing checks the response content from the Datadog edge to the SDK, whatever network components or caches the response passes through. |
| Response signing not enabled | Nothing changes. Datadog signs a response only when the request contains an `Accept-Signature` header. |
| Performance | For each assignment response, the SDK verifies one ECDSA P-256 signature and a short certificate chain. Datadog sends each signed response as one complete body. The response headers add a few kilobytes. |
| Cached or offline data | In `required` mode, the SDK keeps flag data in memory only. After an app restart or page reload, evaluations return default values until a verified response arrives. Offline after a verified response, the SDK serves the verified flags. After their signature expires, it serves them in a stale state by default, or returns default values if `expireVerifiedFlags` is `true`. `maxStaleAge` limits the stale time in all modes. The SDK does not fetch again by itself. See [Fetch again before expiry](#fetch-again-before-expiry). |
| Certificate rotation | Datadog rotates leaf certificates automatically. Each leaf certificate is valid for at most 72 hours. Rotation needs no action from you and no SDK update. See [Certificate rotation](#certificate-rotation). |
| Proxies and custom flag endpoints | A flag proxy or custom flag endpoint is not supported. In `required` mode, the SDK fails closed for it. In `observe` mode, response signing stays off for it. A network proxy that forwards traffic without change does not affect verification. See [Proxies and custom endpoints](#proxies-and-custom-endpoints). |
| Supported Datadog sites | Each SDK release supports the Datadog sites whose roots it contains. On another site, `required` mode sends no flag request and reports `unsupported-site`, and `observe` mode logs a warning and sends unsigned requests. |
| Telemetry | When response signing is on, the iOS and Android SDKs send a `flags.response_signing` event to SDK telemetry. In `observe` mode, they send each result. In `required` mode, they send failures only. The event contains the mode, the result, the SDK version, the site, and for a failure, the reason code. It contains no flag keys, flag values, headers, tokens, or evaluation context. RUM telemetry samples and deduplicates these events, and sends them only when RUM is enabled. The browser SDK does not send this event. |

## Limit the age of stale flags

`maxStaleAge` is an optional setting of the local flags cache in each SDK. It is not a response signing option, and it applies in all response signing modes, including `off`. By default, there is no limit.

If you set `maxStaleAge`, the SDK does not serve flags that are older than `maxStaleAge`. Evaluations then return default values until a new response arrives.

Set `maxStaleAge` if a network component, such as a proxy, can block flag refreshes. Without a limit, this component can keep old flag values in use for as long as it blocks refreshes. Response signing cannot detect a blocked refresh, because there is no new response to verify. For the setting on each platform, see the [iOS][2], [Android][3], and [JavaScript][4] client setup pages.

## Limits of response signing

- **In the browser, signing does not protect against the device owner.** It protects against a party on the network path that changes API responses but not your page scripts, for example a CDN or a cache layer. Do not use client-side flags as the only control for entitlements or security kill switches. Enforce them on your server.
- **Signing does not encrypt responses.** TLS encrypts the traffic. Signing adds a check on top of TLS.
- **Signing does not hide flag values.** The device owner can read the assignments, the flag values, and the signature. Do not put secrets in client-side flag values. To reduce readable flag names in responses, see [Flag Key Obfuscation][5].
- **Signing does not protect a compromised device.** If an attacker controls the device or the application process, the attacker can change the application code, the SDK, or the evaluated values after verification. Enforce sensitive access decisions on your server.
- **Signing does not change authorization.** Your client token and targeting rules control which assignments a client receives. Signing proves only that Datadog produced the response.
- **Key compromise and revocation.** In Preview, Datadog does not send certificate revocation data. A compromised key stays usable while its certificate chain still passes verification.
  - If a leaf key is compromised, a party that holds it can sign responses that pass verification until the leaf certificate or another certificate in its chain expires. A leaf certificate is valid for at most 72 hours. Datadog issues new leaf certificates, and this rotation needs no SDK update.
  - If an intermediate key is compromised, a party that holds it can issue leaf certificates that the SDK accepts until the intermediate certificate expires. Datadog issues a new intermediate certificate, and this rotation needs no SDK update. Chains through the old intermediate certificate can still pass verification until it expires. To stop trust in it earlier, you must update to an SDK version that changes what the SDK trusts.
  - If a root key is compromised, you must update the SDK to replace the pinned root. Datadog publishes a security bulletin in this case.
- **The check starts at the Datadog edge.** Datadog signs responses at its edge network. The check covers the path from the Datadog edge to the SDK.
- **Signing applies to flag assignment responses only.** Exposure events, evaluation telemetry, and response signing telemetry that the SDK sends to Datadog are not signed by this feature.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.rfc-editor.org/rfc/rfc9421
[2]: /feature_flags/client/ios/#limit-the-age-of-stale-flags
[3]: /feature_flags/client/android/#limit-the-age-of-stale-flags
[4]: /feature_flags/client/javascript/#limit-the-age-of-stale-flags
[5]: /feature_flags/concepts/flag_key_obfuscation/
