#![forbid(unsafe_code)]

pub mod sync;

use serde::{Deserialize, Serialize};
use studio_geometry::{Point2D, Polygon2D};
use studio_math::{
    ConfidenceEllipse, DeterministicRng, GAUSS_LEGENDRE_15, bivariate_normal_pdf,
    covariance_confidence_ellipse, rms_dispersion_radius,
};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum HolePreset {
    WaterRightBunkerLeft,
    PeninsulaGreen,
    ForcedCarry,
    OpenGreen,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum ZoneKind {
    Green,
    Bunker,
    Water,
    OutOfBounds,
    Rough,
}

impl ZoneKind {
    /// Illustrative expected strokes to hole out from each landing surface.
    /// Explicitly modeled as an educational demonstration baseline, not proprietary tour data.
    pub fn illustrative_expected_strokes(self) -> f64 {
        match self {
            ZoneKind::Green => 2.02,
            ZoneKind::Rough => 2.52,
            ZoneKind::Bunker => 2.66,
            ZoneKind::Water => 3.70,
            ZoneKind::OutOfBounds => 4.25,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ZoneGeometry {
    pub id: String,
    pub label: String,
    pub kind: ZoneKind,
    pub polygon: Polygon2D,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ShotDispersionInput {
    pub expected_carry_yards: f64,
    pub target_distance_yards: f64,
    pub longitudinal_sd_yards: f64,
    pub lateral_sd_yards: f64,
    pub correlation: f64,
    pub aim_lateral_yards: f64,
    pub aim_angle_deg: f64,
    pub green_width_yards: f64,
    pub green_depth_yards: f64,
    pub preset: HolePreset,
    pub sample_count: u32,
    pub seed: u64,
}

impl Default for ShotDispersionInput {
    fn default() -> Self {
        Self {
            expected_carry_yards: 162.0,
            target_distance_yards: 160.0,
            longitudinal_sd_yards: 8.5,
            lateral_sd_yards: 10.5,
            correlation: -0.25,
            aim_lateral_yards: 0.0,
            aim_angle_deg: 0.0,
            green_width_yards: 26.0,
            green_depth_yards: 28.0,
            preset: HolePreset::WaterRightBunkerLeft,
            sample_count: 250,
            seed: 20_261_130,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct OutcomeProbabilities {
    pub green: f64,
    pub bunker: f64,
    pub water: f64,
    pub out_of_bounds: f64,
    pub rough: f64,
    pub penalty_total: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct SimulatedShot {
    pub id: u32,
    pub x: f64,
    pub y: f64,
    pub distance_to_pin_yards: f64,
    pub zone: ZoneKind,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct AimSweepPoint {
    pub aim_lateral_yards: f64,
    pub green_probability: f64,
    pub penalty_probability: f64,
    pub expected_strokes: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct DensityGrid {
    pub min_x: f64,
    pub max_x: f64,
    pub min_y: f64,
    pub max_y: f64,
    pub size: usize,
    pub max_density: f64,
    pub values: Vec<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ShotDispersionOutput {
    pub mean_point: Point2D,
    pub rms_radius_yards: f64,
    pub ellipses: Vec<ConfidenceEllipse>,
    pub zones: Vec<ZoneGeometry>,
    pub probabilities: OutcomeProbabilities,
    pub expected_strokes: f64,
    pub optimal_aim_lateral_yards: f64,
    pub optimal_expected_strokes: f64,
    pub strokes_saved_by_optimal_aim: f64,
    pub aim_sweep: Vec<AimSweepPoint>,
    pub samples: Vec<SimulatedShot>,
    pub density_grid: DensityGrid,
    pub model_disclaimer: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ClubOption {
    pub id: String,
    pub name: String,
    pub carry_yards: f64,
    pub longitudinal_sd_yards: f64,
    pub lateral_sd_yards: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ClubComparisonRow {
    pub id: String,
    pub name: String,
    pub carry_yards: f64,
    pub carry_delta_yards: f64,
    pub green_probability: f64,
    pub penalty_probability: f64,
    pub expected_strokes: f64,
    pub optimal_aim_lateral_yards: f64,
}

pub fn build_zones(preset: HolePreset, green_width: f64, green_depth: f64) -> Vec<ZoneGeometry> {
    let gw = green_width.clamp(14.0, 44.0);
    let gd = green_depth.clamp(14.0, 44.0);
    let rx = gw / 2.0;
    let ry = gd / 2.0;

    let green = ZoneGeometry {
        id: "green".to_string(),
        label: "Putting Green".to_string(),
        kind: ZoneKind::Green,
        polygon: Polygon2D::ellipse(0.0, 0.0, rx, ry, 40),
    };

    match preset {
        HolePreset::WaterRightBunkerLeft => vec![
            ZoneGeometry {
                id: "water-right".to_string(),
                label: "Right Water Hazard".to_string(),
                kind: ZoneKind::Water,
                polygon: Polygon2D::new(vec![
                    Point2D::new(rx + 2.0, -38.0),
                    Point2D::new(52.0, -38.0),
                    Point2D::new(52.0, 32.0),
                    Point2D::new(rx + 6.0, 32.0),
                    Point2D::new(rx + 1.5, 4.0),
                    Point2D::new(rx + 2.5, -14.0),
                ]),
            },
            ZoneGeometry {
                id: "bunker-left".to_string(),
                label: "Front-Left Greenside Bunker".to_string(),
                kind: ZoneKind::Bunker,
                polygon: Polygon2D::ellipse(-(rx + 4.5), -6.0, 5.5, 9.5, 24),
            },
            green,
        ],
        HolePreset::PeninsulaGreen => vec![
            ZoneGeometry {
                id: "water-left".to_string(),
                label: "Left Pond".to_string(),
                kind: ZoneKind::Water,
                polygon: Polygon2D::rect(-52.0, -(rx + 2.5), -32.0, 40.0),
            },
            ZoneGeometry {
                id: "water-right".to_string(),
                label: "Right Pond".to_string(),
                kind: ZoneKind::Water,
                polygon: Polygon2D::rect(rx + 2.5, 52.0, -32.0, 40.0),
            },
            ZoneGeometry {
                id: "water-long".to_string(),
                label: "Back Water".to_string(),
                kind: ZoneKind::Water,
                polygon: Polygon2D::rect(-(rx + 2.5), rx + 2.5, ry + 2.5, 42.0),
            },
            green,
        ],
        HolePreset::ForcedCarry => vec![
            ZoneGeometry {
                id: "water-front".to_string(),
                label: "Front Forced-Carry Creek".to_string(),
                kind: ZoneKind::Water,
                polygon: Polygon2D::rect(-48.0, 48.0, -40.0, -(ry + 2.0)),
            },
            ZoneGeometry {
                id: "ob-right".to_string(),
                label: "Right Boundary (OB)".to_string(),
                kind: ZoneKind::OutOfBounds,
                polygon: Polygon2D::rect(rx + 10.0, 54.0, -(ry + 2.0), 42.0),
            },
            ZoneGeometry {
                id: "bunker-back".to_string(),
                label: "Back Center Bunker".to_string(),
                kind: ZoneKind::Bunker,
                polygon: Polygon2D::ellipse(0.0, ry + 5.5, 10.0, 4.5, 24),
            },
            green,
        ],
        HolePreset::OpenGreen => vec![
            ZoneGeometry {
                id: "bunker-front-right".to_string(),
                label: "Front-Right Bunker".to_string(),
                kind: ZoneKind::Bunker,
                polygon: Polygon2D::ellipse(rx + 4.0, -7.0, 5.0, 7.5, 24),
            },
            green,
        ],
    }
}

fn classify_point(point: Point2D, zones: &[ZoneGeometry]) -> ZoneKind {
    // Precedence: Green -> Water -> OutOfBounds -> Bunker -> Rough
    for priority in [
        ZoneKind::Green,
        ZoneKind::Water,
        ZoneKind::OutOfBounds,
        ZoneKind::Bunker,
    ] {
        for zone in zones {
            if zone.kind == priority && zone.polygon.contains_point(point) {
                return priority;
            }
        }
    }
    ZoneKind::Rough
}

fn landing_mean(input: &ShotDispersionInput, aim_lateral_override: Option<f64>) -> Point2D {
    let aim_x = aim_lateral_override.unwrap_or(input.aim_lateral_yards);
    let angle_rad = input.aim_angle_deg.clamp(-20.0, 20.0).to_radians();
    let carry = input.expected_carry_yards.clamp(40.0, 320.0);
    let target = input.target_distance_yards.clamp(40.0, 320.0);

    let mean_x = aim_x + carry * angle_rad.sin();
    let mean_y = carry * angle_rad.cos() - target;
    Point2D::new(mean_x, mean_y)
}

/// Integrates outcome probabilities over the bivariate normal distribution
/// using composite 2x2 tiles of 15x15 Gauss-Legendre quadrature (900 nodes total)
/// spanning +-4.5 sigma around the landing mean for sharp polygon boundary accuracy.
fn integrate_probabilities(
    mean: Point2D,
    sigma_x: f64,
    sigma_y: f64,
    rho: f64,
    zones: &[ZoneGeometry],
) -> OutcomeProbabilities {
    let sx = sigma_x.max(1.0);
    let sy = sigma_y.max(1.0);
    let r = rho.clamp(-0.90, 0.90);

    let span_x = 4.5 * sx;
    let span_y = 4.5 * sy;

    let mut green = 0.0;
    let mut bunker = 0.0;
    let mut water = 0.0;
    let mut ob = 0.0;
    let mut rough = 0.0;

    // 2x2 sub-domain composite quadrature -> 30x30 = 900 exact weighted nodes
    let sub_x_edges = [mean.x - span_x, mean.x, mean.x + span_x];
    let sub_y_edges = [mean.y - span_y, mean.y, mean.y + span_y];

    for ix in 0..2 {
        let ax = sub_x_edges[ix];
        let bx = sub_x_edges[ix + 1];
        let mid_x = 0.5 * (ax + bx);
        let half_x = 0.5 * (bx - ax);

        for iy in 0..2 {
            let ay = sub_y_edges[iy];
            let by = sub_y_edges[iy + 1];
            let mid_y = 0.5 * (ay + by);
            let half_y = 0.5 * (by - ay);

            for (nx, wx) in GAUSS_LEGENDRE_15 {
                let x = mid_x + half_x * nx;
                for (ny, wy) in GAUSS_LEGENDRE_15 {
                    let y = mid_y + half_y * ny;
                    let weight = wx
                        * wy
                        * half_x
                        * half_y
                        * bivariate_normal_pdf(x, y, mean.x, mean.y, sx, sy, r);
                    match classify_point(Point2D::new(x, y), zones) {
                        ZoneKind::Green => green += weight,
                        ZoneKind::Bunker => bunker += weight,
                        ZoneKind::Water => water += weight,
                        ZoneKind::OutOfBounds => ob += weight,
                        ZoneKind::Rough => rough += weight,
                    }
                }
            }
        }
    }

    let total = (green + bunker + water + ob + rough).max(1e-12);
    green /= total;
    bunker /= total;
    water /= total;
    ob /= total;
    rough /= total;

    OutcomeProbabilities {
        green,
        bunker,
        water,
        out_of_bounds: ob,
        rough,
        penalty_total: water + ob,
    }
}

fn expected_strokes_from_probs(probs: &OutcomeProbabilities) -> f64 {
    probs.green * ZoneKind::Green.illustrative_expected_strokes()
        + probs.rough * ZoneKind::Rough.illustrative_expected_strokes()
        + probs.bunker * ZoneKind::Bunker.illustrative_expected_strokes()
        + probs.water * ZoneKind::Water.illustrative_expected_strokes()
        + probs.out_of_bounds * ZoneKind::OutOfBounds.illustrative_expected_strokes()
}

pub fn evaluate_shot_dispersion(input: &ShotDispersionInput) -> ShotDispersionOutput {
    let sx = input.lateral_sd_yards.clamp(2.0, 35.0);
    let sy = input.longitudinal_sd_yards.clamp(2.0, 35.0);
    let rho = input.correlation.clamp(-0.85, 0.85);
    let zones = build_zones(
        input.preset,
        input.green_width_yards,
        input.green_depth_yards,
    );
    let mean = landing_mean(input, None);

    let ellipses = vec![
        covariance_confidence_ellipse(mean.x, mean.y, sx, sy, rho, 0.50, "50% CEP"),
        covariance_confidence_ellipse(mean.x, mean.y, sx, sy, rho, 0.68, "68% Core"),
        covariance_confidence_ellipse(mean.x, mean.y, sx, sy, rho, 0.90, "90% Envelope"),
    ];

    let probabilities = integrate_probabilities(mean, sx, sy, rho, &zones);
    let expected_strokes = expected_strokes_from_probs(&probabilities);

    // Sweep lateral aim from -24 to +24 yards in 2-yard steps
    let mut aim_sweep = Vec::with_capacity(25);
    let mut best_aim = 0.0;
    let mut best_strokes = f64::INFINITY;
    for step in -12..=12 {
        let candidate_aim = (step * 2) as f64;
        let candidate_mean = landing_mean(input, Some(candidate_aim));
        let p = integrate_probabilities(candidate_mean, sx, sy, rho, &zones);
        let es = expected_strokes_from_probs(&p);
        if es < best_strokes {
            best_strokes = es;
            best_aim = candidate_aim;
        }
        aim_sweep.push(AimSweepPoint {
            aim_lateral_yards: candidate_aim,
            green_probability: p.green,
            penalty_probability: p.penalty_total,
            expected_strokes: es,
        });
    }

    // Deterministic Monte Carlo sample points for visual inspection and tabular audit
    let count = input.sample_count.clamp(50, 1_500);
    let mut rng = DeterministicRng::new(input.seed);
    let mut samples = Vec::with_capacity(count as usize);
    let pin = Point2D::new(0.0, 0.0);
    for id in 1..=count {
        let (x, y) = rng.next_bivariate_normal(mean.x, mean.y, sx, sy, rho);
        let pt = Point2D::new(x, y);
        samples.push(SimulatedShot {
            id,
            x,
            y,
            distance_to_pin_yards: pt.distance_to(pin),
            zone: classify_point(pt, &zones),
        });
    }

    // Compact 29x29 density grid over [-42, 42] x [-38, 38] for smooth heatmap contours
    let grid_size = 29usize;
    let min_x = -42.0;
    let max_x = 42.0;
    let min_y = -38.0;
    let max_y = 38.0;
    let mut values = Vec::with_capacity(grid_size * grid_size);
    let mut max_density = 0.0f64;
    for row in 0..grid_size {
        let y = min_y + (max_y - min_y) * (row as f64) / ((grid_size - 1) as f64);
        for col in 0..grid_size {
            let x = min_x + (max_x - min_x) * (col as f64) / ((grid_size - 1) as f64);
            let pdf = bivariate_normal_pdf(x, y, mean.x, mean.y, sx, sy, rho);
            if pdf > max_density {
                max_density = pdf;
            }
            values.push(pdf);
        }
    }

    ShotDispersionOutput {
        mean_point: mean,
        rms_radius_yards: rms_dispersion_radius(sx, sy),
        ellipses,
        zones,
        probabilities,
        expected_strokes,
        optimal_aim_lateral_yards: best_aim,
        optimal_expected_strokes: best_strokes,
        strokes_saved_by_optimal_aim: (expected_strokes - best_strokes).max(0.0),
        aim_sweep,
        samples,
        density_grid: DensityGrid {
            min_x,
            max_x,
            min_y,
            max_y,
            size: grid_size,
            max_density,
            values,
        },
        model_disclaimer: "Illustrative public bivariate Gaussian model compiled to WebAssembly. Production Dispersion incorporates weather, elevation, lie multipliers, and course-specific surface geometry.".to_string(),
    }
}

pub fn compare_clubs(input: &ShotDispersionInput, clubs: &[ClubOption]) -> Vec<ClubComparisonRow> {
    let zones = build_zones(
        input.preset,
        input.green_width_yards,
        input.green_depth_yards,
    );
    let mut rows: Vec<ClubComparisonRow> = clubs
        .iter()
        .map(|club| {
            let mut club_input = input.clone();
            club_input.expected_carry_yards = club.carry_yards;
            club_input.longitudinal_sd_yards = club.longitudinal_sd_yards;
            club_input.lateral_sd_yards = club.lateral_sd_yards;

            let mean = landing_mean(&club_input, None);
            let probs = integrate_probabilities(
                mean,
                club.lateral_sd_yards,
                club.longitudinal_sd_yards,
                input.correlation,
                &zones,
            );
            let expected_strokes = expected_strokes_from_probs(&probs);

            let mut best_aim = 0.0;
            let mut best_strokes = f64::INFINITY;
            for step in -10..=10 {
                let candidate_aim = (step * 2) as f64;
                let c_mean = landing_mean(&club_input, Some(candidate_aim));
                let c_probs = integrate_probabilities(
                    c_mean,
                    club.lateral_sd_yards,
                    club.longitudinal_sd_yards,
                    input.correlation,
                    &zones,
                );
                let c_es = expected_strokes_from_probs(&c_probs);
                if c_es < best_strokes {
                    best_strokes = c_es;
                    best_aim = candidate_aim;
                }
            }

            ClubComparisonRow {
                id: club.id.clone(),
                name: club.name.clone(),
                carry_yards: club.carry_yards,
                carry_delta_yards: club.carry_yards - input.target_distance_yards,
                green_probability: probs.green,
                penalty_probability: probs.penalty_total,
                expected_strokes,
                optimal_aim_lateral_yards: best_aim,
            }
        })
        .collect();

    rows.sort_by(|a, b| a.expected_strokes.total_cmp(&b.expected_strokes));
    rows
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_scenario_probabilities_sum_to_one() {
        let out = evaluate_shot_dispersion(&ShotDispersionInput::default());
        let sum = out.probabilities.green
            + out.probabilities.bunker
            + out.probabilities.water
            + out.probabilities.out_of_bounds
            + out.probabilities.rough;
        assert!((sum - 1.0).abs() < 1e-9);
        assert!(out.probabilities.green > 0.45 && out.probabilities.green < 0.85);
        assert!(out.probabilities.water > 0.05);
    }

    #[test]
    fn water_right_shifts_optimal_aim_left() {
        let input = ShotDispersionInput {
            preset: HolePreset::WaterRightBunkerLeft,
            lateral_sd_yards: 12.0,
            ..ShotDispersionInput::default()
        };
        let out = evaluate_shot_dispersion(&input);
        assert!(
            out.optimal_aim_lateral_yards < 0.0,
            "expected optimal aim left of pin away from water, got {}",
            out.optimal_aim_lateral_yards
        );
        assert!(out.optimal_expected_strokes <= out.expected_strokes + 1e-9);
    }

    #[test]
    fn deterministic_fixture_parity() {
        let input = ShotDispersionInput::default();
        let first = evaluate_shot_dispersion(&input);
        let second = evaluate_shot_dispersion(&input);
        assert_eq!(first, second);
        assert_eq!(first.samples.len(), 250);
    }

    #[test]
    fn club_comparison_ranks_best_club_first() {
        let input = ShotDispersionInput::default();
        let clubs = vec![
            ClubOption {
                id: "6i".to_string(),
                name: "6 Iron".to_string(),
                carry_yards: 174.0,
                longitudinal_sd_yards: 9.5,
                lateral_sd_yards: 11.5,
            },
            ClubOption {
                id: "7i".to_string(),
                name: "7 Iron".to_string(),
                carry_yards: 162.0,
                longitudinal_sd_yards: 8.5,
                lateral_sd_yards: 10.0,
            },
            ClubOption {
                id: "8i".to_string(),
                name: "8 Iron".to_string(),
                carry_yards: 149.0,
                longitudinal_sd_yards: 7.5,
                lateral_sd_yards: 9.0,
            },
        ];
        let ranked = compare_clubs(&input, &clubs);
        assert_eq!(ranked.len(), 3);
        assert_eq!(ranked[0].id, "7i");
        assert!(ranked[0].expected_strokes <= ranked[1].expected_strokes);
    }
}
