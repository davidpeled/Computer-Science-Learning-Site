---
name: visualize-adapter
description: Use when the user asks to visualize, diagram, animate or explain how the Adapter pattern works in code you wrote or changed, for example "show me how the adapter you added works", "explain the wrapper around the payment SDK", or "make a visual of how the old API is translated". Produces a self-contained HTML page in the CS learning site's style that plays a call going through the adapter, translated on the way in and the answer translated on the way out, against the user's real classes and code. Typical for code that wraps a third-party SDK, a legacy module, an external API or a different data format so it fits an interface the app already uses.
---

# Visualize: Adapter (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Adapter pattern. The site's lesson ("Design Patterns / Adapter") is the reference for the idea itself. It tells it with a weather app: `forecastLine` uses a `WeatherSource` (Celsius by city name), and `OldWeatherAdapter` wraps a third-party `OldWeatherApi` (Fahrenheit by city code). Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Adapter`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **target interface** (or type, or function signature) that the user's code is written against.
- An **adaptee**: a class, SDK, module or API with useful behavior and a **different** interface, usually one the user cannot or should not change.
- An **adapter** that implements the target, **holds the adaptee**, and translates: renames methods, converts arguments, units or formats on the way in, and converts results or errors on the way out.

It is probably something else when:

- the wrapper has the **same** interface as what it wraps and adds behavior (logging, caching, retries): that is **Decorator** (use `visualize-decorator`),
- one class offers a **simpler** interface over **several** classes: that is **Facade** (use `visualize-facade`),
- the wrapper only forwards calls unchanged: say it is a thin wrapper, not an adapter.

Functional forms count: a function that converts one client's shape into the shape the app expects (`toWeatherSource(oldApi)`) is an adapter; map the function to the adapter node.

## 2. Map the change onto the roles

| Role in Adapter | What to look for in the change |
| --- | --- |
| Target | The interface or type the app depends on. Quote its method. |
| Adaptee | The existing class or SDK, and the method of it that the adapter calls. |
| Adapter | The new class or function. Name each translation it does, in and out. |
| Client | The code that calls the target and never sees the adaptee. |

## 3. Scenario outline

Put the client on the left, the adapter in the middle with the target interface above it (an `implements` edge from adapter to target), and the adaptee on the right. 8 to 10 steps:

1. The client and the target interface: what the app expects. The adapter is `hidden`.
2. The adaptee, `focus`: what it offers instead, and why it cannot change (third-party, legacy, shared).
3. The adapter appears: `change` on it and on its two edges.
4. The client calls the target method, with real arguments (`message` on the client edge).
5. The adapter translates the request (`change`), naming the real conversion.
6. The adapter calls the adaptee in the adaptee's terms (`message`).
7. The adaptee answers in its own terms (`reverse` message).
8. The adapter translates the answer (and any error) (`change`).
9. The client gets the answer it expects (`reverse` message), never having seen the adaptee.
10. The payoff: the adapter `accent`, the adaptee `dim`. Swapping provider is a new adapter; the client does not change.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The app depends on its own interface, not on the vendor's, so the vendor can be swapped or upgraded in one place.
- The translation (names, units, formats, errors) lives in one class and can be tested alone.
- Several providers can sit behind one interface.

Costs (keep the ones that are true for this code):

- One more class and one more hop to read through.
- If the two interfaces differ in meaning, the adapter has to guess or invent behavior, which hides real gaps.
- Features the adaptee has but the target lacks are out of reach unless the target grows.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
