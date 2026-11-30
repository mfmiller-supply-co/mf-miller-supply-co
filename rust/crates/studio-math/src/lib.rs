#![forbid(unsafe_code)]

use serde::{Deserialize, Serialize};
use std::f64::consts::{PI, SQRT_2};

/// Abramowitz & Stegun 7.1.26 approximation of the standard normal CDF.
/// Maximum absolute error is below 7.5e-8 across all real inputs.
pub fn normal_cdf(x: f64) -> f64 {
    if !x.is_finite() {
        return if x.is_sign_positive() { 1.0 } else { 0.0 };
    }
    let t = 1.0 / (1.0 + 0.231_641_9 * x.abs());
    let d = 0.398_942_280_401_432_7 * (-0.5 * x * x).exp();
    let poly = t
        * (0.319_381_530
            + t * (-0.356_563_782
                + t * (1.781_477_937 + t * (-1.821_255_978 + t * 1.330_274_429))));
    let p = d * poly;
    if x >= 0.0 { 1.0 - p } else { p }
}

/// Probability mass of a 1D normal variable N(mean, sd^2) inside [lo, hi].
pub fn gaussian_band(mean: f64, sd: f64, lo: f64, hi: f64) -> f64 {
    if hi <= lo {
        return 0.0;
    }
    if sd <= 1e-12 {
        return if mean >= lo && mean <= hi { 1.0 } else { 0.0 };
    }
    let z1 = (lo - mean) / sd;
    let z2 = (hi - mean) / sd;
    (normal_cdf(z2) - normal_cdf(z1)).clamp(0.0, 1.0)
}

/// Correlated 2D bivariate Gaussian probability density function.
pub fn bivariate_normal_pdf(
    x: f64,
    y: f64,
    mean_x: f64,
    mean_y: f64,
    sigma_x: f64,
    sigma_y: f64,
    rho: f64,
) -> f64 {
    let sx = sigma_x.max(1e-6);
    let sy = sigma_y.max(1e-6);
    let r = rho.clamp(-0.98, 0.98);
    let one_minus_r2 = 1.0 - r * r;
    let zx = (x - mean_x) / sx;
    let zy = (y - mean_y) / sy;
    let exponent = -0.5 * (zx * zx - 2.0 * r * zx * zy + zy * zy) / one_minus_r2;
    let norm = 2.0 * PI * sx * sy * one_minus_r2.sqrt();
    exponent.exp() / norm
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ConfidenceEllipse {
    pub probability: f64,
    pub label: String,
    pub center_x: f64,
    pub center_y: f64,
    pub semi_major: f64,
    pub semi_minor: f64,
    pub rotation_deg: f64,
    pub area_sq_yards: f64,
}

/// Exact analytical eigendecomposition of a 2x2 covariance matrix
/// scaled by chi-squared quantile `-2 * ln(1 - probability)` for 2 degrees of freedom.
pub fn covariance_confidence_ellipse(
    center_x: f64,
    center_y: f64,
    sigma_x: f64,
    sigma_y: f64,
    rho: f64,
    probability: f64,
    label: &str,
) -> ConfidenceEllipse {
    let sx = sigma_x.max(1e-6);
    let sy = sigma_y.max(1e-6);
    let r = rho.clamp(-0.98, 0.98);
    let p = probability.clamp(0.01, 0.999);

    let a = sx * sx;
    let d = sy * sy;
    let b = r * sx * sy;

    let trace = a + d;
    let diff = a - d;
    let disc = (diff * diff + 4.0 * b * b).sqrt();

    let lambda_major = (0.5 * (trace + disc)).max(1e-12);
    let lambda_minor = (0.5 * (trace - disc)).max(1e-12);

    // Chi-squared quantile for k = 2 degrees of freedom: -2 * ln(1 - p)
    let chi2_scale = -2.0 * (1.0 - p).ln();
    let semi_major = (lambda_major * chi2_scale).sqrt();
    let semi_minor = (lambda_minor * chi2_scale).sqrt();

    let rotation_rad = if b.abs() < 1e-12 {
        if a >= d { 0.0 } else { PI / 2.0 }
    } else {
        (lambda_major - a).atan2(b)
    };

    ConfidenceEllipse {
        probability: p,
        label: label.to_string(),
        center_x,
        center_y,
        semi_major,
        semi_minor,
        rotation_deg: rotation_rad.to_degrees(),
        area_sq_yards: PI * semi_major * semi_minor,
    }
}

/// 15-point Gauss-Legendre quadrature nodes and weights on [-1, 1].
pub const GAUSS_LEGENDRE_15: [(f64, f64); 15] = [
    (-0.987_992_518_020_485_4, 0.030_753_241_996_117_27),
    (-0.937_273_392_400_706, 0.070_366_047_488_108_12),
    (-0.848_206_583_410_427_2, 0.107_159_220_467_171_94),
    (-0.724_417_731_360_170_1, 0.139_570_677_926_154_32),
    (-0.570_972_172_608_538_8, 0.166_269_205_816_993_92),
    (-0.394_151_347_077_563_4, 0.186_161_000_015_562_2),
    (-0.201_194_093_997_434_52, 0.198_431_485_327_111_58),
    (0.0, 0.202_578_241_925_561_3),
    (0.201_194_093_997_434_52, 0.198_431_485_327_111_58),
    (0.394_151_347_077_563_4, 0.186_161_000_015_562_2),
    (0.570_972_172_608_538_8, 0.166_269_205_816_993_92),
    (0.724_417_731_360_170_1, 0.139_570_677_926_154_32),
    (0.848_206_583_410_427_2, 0.107_159_220_467_171_94),
    (0.937_273_392_400_706, 0.070_366_047_488_108_12),
    (0.987_992_518_020_485_4, 0.030_753_241_996_117_27),
];

/// Deterministic SplitMix64 PRNG for reproducible native/WASM Monte Carlo simulations.
#[derive(Debug, Clone)]
pub struct DeterministicRng {
    state: u64,
}

impl DeterministicRng {
    pub fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    /// Uniform f64 in (0, 1).
    pub fn next_unit_open(&mut self) -> f64 {
        let bits = self.next_u64() >> 11;
        ((bits as f64) + 0.5) / ((1u64 << 53) as f64)
    }

    /// Standard normal pair via Box-Muller transform.
    pub fn next_standard_normal_pair(&mut self) -> (f64, f64) {
        let u1 = self.next_unit_open().max(1e-15);
        let u2 = self.next_unit_open();
        let radius = (-2.0 * u1.ln()).sqrt();
        let theta = 2.0 * PI * u2;
        (radius * theta.cos(), radius * theta.sin())
    }

    /// Correlated bivariate normal sample via Cholesky decomposition.
    pub fn next_bivariate_normal(
        &mut self,
        mean_x: f64,
        mean_y: f64,
        sigma_x: f64,
        sigma_y: f64,
        rho: f64,
    ) -> (f64, f64) {
        let (z1, z2) = self.next_standard_normal_pair();
        let r = rho.clamp(-0.98, 0.98);
        let x = mean_x + sigma_x * z1;
        let y = mean_y + sigma_y * (r * z1 + (1.0 - r * r).sqrt() * z2);
        (x, y)
    }
}

/// Circular error probable (50% radius) approximation for quick diagnostics.
pub fn rms_dispersion_radius(sigma_x: f64, sigma_y: f64) -> f64 {
    ((sigma_x * sigma_x + sigma_y * sigma_y) / 2.0).sqrt() * SQRT_2
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normal_cdf_matches_reference_values() {
        assert!((normal_cdf(0.0) - 0.5).abs() < 1e-7);
        assert!((normal_cdf(1.0) - 0.841_344_7).abs() < 1e-6);
        assert!((normal_cdf(-1.0) - 0.158_655_3).abs() < 1e-6);
        assert!((normal_cdf(1.96) - 0.975_002_1).abs() < 1e-5);
        assert!((normal_cdf(-3.0) + normal_cdf(3.0) - 1.0).abs() < 1e-7);
    }

    #[test]
    fn bivariate_pdf_integrates_to_one() {
        let sx = 9.0;
        let sy = 11.0;
        let rho = -0.35;
        let half_x = 5.0 * sx;
        let half_y = 5.0 * sy;
        let mut total = 0.0;
        for (nx, wx) in GAUSS_LEGENDRE_15 {
            let x = nx * half_x;
            for (ny, wy) in GAUSS_LEGENDRE_15 {
                let y = ny * half_y;
                total +=
                    wx * wy * half_x * half_y * bivariate_normal_pdf(x, y, 0.0, 0.0, sx, sy, rho);
            }
        }
        assert!((total - 1.0).abs() < 1e-3, "integrated pdf was {total}");
    }

    #[test]
    fn covariance_ellipse_invariants_hold() {
        let e50 = covariance_confidence_ellipse(0.0, 0.0, 10.0, 8.0, 0.4, 0.5, "50%");
        let e90 = covariance_confidence_ellipse(0.0, 0.0, 10.0, 8.0, 0.4, 0.9, "90%");
        assert!(e90.semi_major > e50.semi_major);
        assert!(e90.semi_minor > e50.semi_minor);
        assert!(e50.semi_major >= e50.semi_minor);
        assert!(e50.area_sq_yards > 0.0);
    }

    #[test]
    fn deterministic_rng_reproduces_identical_sequence() {
        let mut a = DeterministicRng::new(42);
        let mut b = DeterministicRng::new(42);
        for _ in 0..50 {
            assert_eq!(
                a.next_bivariate_normal(0.0, 0.0, 10.0, 8.0, -0.3),
                b.next_bivariate_normal(0.0, 0.0, 10.0, 8.0, -0.3)
            );
        }
    }

    #[test]
    fn empirical_sample_moments_converge_to_parameters() {
        let mut rng = DeterministicRng::new(20261130);
        let n = 20_000;
        let mut sum_x = 0.0;
        let mut sum_y = 0.0;
        let mut pts = Vec::with_capacity(n);
        for _ in 0..n {
            let p = rng.next_bivariate_normal(2.5, -1.5, 10.0, 8.0, -0.4);
            sum_x += p.0;
            sum_y += p.1;
            pts.push(p);
        }
        let mx = sum_x / (n as f64);
        let my = sum_y / (n as f64);
        let mut vx = 0.0;
        let mut vy = 0.0;
        let mut cov = 0.0;
        for (x, y) in pts {
            vx += (x - mx).powi(2);
            vy += (y - my).powi(2);
            cov += (x - mx) * (y - my);
        }
        let sx = (vx / ((n - 1) as f64)).sqrt();
        let sy = (vy / ((n - 1) as f64)).sqrt();
        let rho = (cov / ((n - 1) as f64)) / (sx * sy);
        assert!((mx - 2.5).abs() < 0.25);
        assert!((my + 1.5).abs() < 0.25);
        assert!((sx - 10.0).abs() < 0.25);
        assert!((sy - 8.0).abs() < 0.25);
        assert!((rho + 0.4).abs() < 0.03);
    }
}
