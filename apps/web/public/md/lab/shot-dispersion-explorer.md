---
title: "Shot Dispersion Explorer · Interactive Lab"
description: "Adjust expected carry distance, longitudinal and lateral variance, directional correlation, aim line, and hazard layouts to inspect real 2D probability integrals computed in Rust/WASM inside a Web Worker."
url: "https://mfmillersupplyco.com/lab/shot-dispersion-explorer"
updated: "2026-11-30"
---

# Shot Dispersion Explorer

> Correlated bivariate Gaussian dispersion, polygon hazard integration, and tactical aim optimization in Rust & WebAssembly.

Adjust expected carry distance, longitudinal and lateral variance, directional correlation, aim line, and hazard layouts to inspect real 2D probability integrals computed in Rust/WASM inside a Web Worker.

- **Runtime:** rust-wasm
- **Source Crates:** studio-math, studio-geometry, studio-demos, studio-wasm
- **Related Product:** https://mfmillersupplyco.com/products/dispersion

---

## How the Computation Works

Every shot landing coordinate $(x, y)$ relative to the center of the green is modeled as a correlated bivariate normal random vector:

$$
\mathbf{p} \sim \mathcal{N}\!\left(\boldsymbol{\mu}, \Sigma\right), \qquad
\Sigma = \begin{pmatrix}
\sigma_x^2 & \rho \sigma_x \sigma_y \\
\rho \sigma_x \sigma_y & \sigma_y^2
\end{pmatrix}
$$

Rather than relying on rough circular approximations, the compiled Rust WebAssembly engine performs three exact steps in a background Web Worker:

1. **Analytical Covariance Eigendecomposition (`studio-math`):** Computes exact major/minor axes and principal rotation angles for the 50% CEP, 68% Core, and 90% Envelope confidence ellipses using the two-degree-of-freedom chi-squared quantile $\chi^2_2(p) = -2\ln(1 - p)$.
2. **Composite 2D Gauss-Legendre Quadrature (`studio-demos` + `studio-geometry`):** Integrates the bivariate PDF across $900$ weighted quadrature nodes spanning $\pm 4.5\sigma$, classifying each node against exact ray-cast hazard and putting-green polygons.
3. **Lateral Aim Sweep & Deterministic Simulation:** Evaluates expected strokes across lateral aim lines from $-24$ to $+24$ yards to surface the mathematically optimal target line, and generates deterministic SplitMix64 + Box-Muller simulated shots for tabular inspection and JSON export.
