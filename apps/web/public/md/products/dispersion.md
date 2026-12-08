---
title: "Dispersion — An intelligent golf companion for every round."
description: "An open, probability-first golf companion combining straightforward on-course GPS yardages and scoring with bivariate shot analytics, tactical aim optimization, and an open course atlas."
url: "https://mfmillersupplyco.com/products/dispersion"
updated: "2026-12-08"
---

# Dispersion

> An intelligent golf companion for every round.

An open, probability-first golf companion combining straightforward on-course GPS yardages and scoring with bivariate shot analytics, tactical aim optimization, and an open course atlas.

## Specifications

- **Status:** active-development — In active native iOS, iPadOS, watchOS, and Rust core development; foundational math and course atlas specifications are open source.
- **Platforms:** iPhone · iPad · Apple Watch · Open Specifications
- **Licensing:** Proprietary iOS/watchOS application and compiled tactical core; dispersion-math and course-atlas-spec are published under the MIT License.
- **Website:** https://dispersion.mfmillersupplyco.com

### Public Repositories

- dispersion-math (MIT): https://github.com/dispersion-app/dispersion-math
- course-atlas-spec (MIT): https://github.com/dispersion-app/course-atlas-spec

## Problem

Golfers rarely miss greens because they misremember their average 7-iron distance. They miss because single-number averages hide shot spread, directional correlation, short-side risk, and asymmetric hazards—while most golf apps lock course data and basic GPS behind opaque subscriptions.

## Audience

Everyday golfers who want clean, reliable yardages and scoring—and analytical players who want honest dispersion modeling, hazard probability, and course mapping without paywalled telemetry.

## Engineering

Native SwiftUI and Apple Maps Metal rendering paired with a compiled Rust computational core for bivariate Gaussian quadrature, polygon geometry, and sensor fusion. Foundational probability math and course bundle schemas are published openly under MIT.

## Capabilities

- **Everyday On-Course Clarity:** Front, middle, and back green yardages, clean scoring, and Apple Watch round sync—usable immediately on the first tee without configuring a statistical model.
- **Discoverable Shot Dispersion & Tactical Aim:** When you want deeper insight, overlay your true bivariate shot pattern over hazards, evaluate green vs. penalty probabilities, and see how aiming away from short-side trouble lowers expected strokes.
- **Open Course Atlas Infrastructure:** Built on an open JSON Schema (v2) with stable ULIDs, multi-routing support, interior polygon cutouts, and per-feature provenance so course geometry can remain a shared, inspectable public good. Offline GPS bundles work for courses mapped or cached on-device.
- **Native Hardware Leverage:** Uses Apple Maps Metal rendering, fused barometric and elevation telemetry, Pro iPhone LiDAR green/lie slope scanning, and an open BLE club grip sensor advertising specification.

---

## Complexity Should Be Discoverable, Not Mandatory

A good golf companion has to work when you are walking up the fourth fairway in light rain with two minutes to hit your shot. Dispersion begins with immediate fundamentals: crisp satellite geometry, front/middle/back yardages, club distances, and frictionless scoring on iPhone and Apple Watch.

Beneath that everyday surface sits a serious quantitative engine. Every club has a two-dimensional landing distribution—longitudinal variance, lateral variance, and directional correlation. When water guards the right side of a green and a bunker guards the left, aiming directly at the flagstick is frequently a mathematical mistake. Dispersion makes those trade-offs visible directly on the hole.

## Honest Offline Coverage and Open Course Infrastructure

Course geometry should not belong exclusively to closed data brokers. Through [course-atlas-spec](/open-works/course-atlas-spec), Dispersion publishes an open, versioned GeoJSON bundle and incremental patch specification alongside an open Bluetooth Low Energy advertising protocol for DIY club grip sensors. Offline GPS coverage applies to courses that have been mapped or synced to the device—never represented as unverifiable global coverage claims.

You can explore the underlying statistical geometry directly in the browser using our Rust/WASM [Shot Dispersion Explorer](/lab/shot-dispersion-explorer).
