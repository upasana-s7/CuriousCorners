# AI assistant integration audit

**Audit scope:** Read-only inspection of the current CuriousCorners source on the `main` branch while preparing the city-exploration feature update. No AI integration code, provider, key, endpoint, or dependency was added or changed.

## Findings

- The current `package.json` includes React Native, Firebase App/Auth/Firestore, Leaflet, and WebView dependencies. It does not list an AI SDK or model-provider client.
- The inspected `src/services/firebaseServices.ts` handles Firebase runtime loading, authentication, Firestore catalog subscriptions, account progress, and journal persistence. It does not expose an AI completion or assistant endpoint.
- The inspected navigation and screen components do not show an AI assistant screen or assistant service.
- A repository code search for `gemini` returned no matching source results.
- No existing AI API integration could be identified in the inspected files. This is not a claim that every historical commit, deployment secret, or external service configuration has been audited.

## Current capability

CuriousCorners currently provides curated, bundled/Firestore-backed Bengaluru destinations and self-guided quest flows. It does not currently provide conversational AI, generated recommendations, natural-language place search, or an AI-powered itinerary.

## Work required before adding an assistant

1. Decide the assistant's bounded responsibilities (for example: explain destination information, help filter the existing catalog, or suggest a self-guided route).
2. Choose and approve a provider and deployment architecture. Keep provider credentials on a trusted server; never embed secret API keys in the React Native app or public repository.
3. Define request/response contracts, rate limits, privacy disclosures, safety boundaries, and a graceful offline/provider-failure experience.
4. Add the backend endpoint and client integration only after the provider, hosting, budget, and data-handling choices are approved.
5. Test that the assistant only uses the app's curated destination data where appropriate and does not invent opening hours, prices, access rules, or visit verification.

## Explicitly not done

No provider was selected, no API key was requested or created, no paid service was enabled, no new dependency was installed, and no AI code was implemented as part of this feature batch.
