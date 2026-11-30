#![forbid(unsafe_code)]

use serde::{Deserialize, Serialize};
use std::f64::consts::TAU;

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub struct Point2D {
    pub x: f64,
    pub y: f64,
}

impl Point2D {
    pub const fn new(x: f64, y: f64) -> Self {
        Self { x, y }
    }

    pub fn distance_to(self, other: Self) -> f64 {
        ((self.x - other.x).powi(2) + (self.y - other.y).powi(2)).sqrt()
    }
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct BoundingBox {
    pub min_x: f64,
    pub max_x: f64,
    pub min_y: f64,
    pub max_y: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Polygon2D {
    pub vertices: Vec<Point2D>,
}

impl Polygon2D {
    pub fn new(vertices: Vec<Point2D>) -> Self {
        Self { vertices }
    }

    /// Generates an axis-aligned elliptical polygon sampled counter-clockwise.
    pub fn ellipse(center_x: f64, center_y: f64, rx: f64, ry: f64, segments: usize) -> Self {
        let count = segments.max(8);
        let mut vertices = Vec::with_capacity(count);
        for i in 0..count {
            let theta = TAU * (i as f64) / (count as f64);
            vertices.push(Point2D::new(
                center_x + rx * theta.cos(),
                center_y + ry * theta.sin(),
            ));
        }
        Self { vertices }
    }

    /// Generates a rectangle from inclusive bounds.
    pub fn rect(min_x: f64, max_x: f64, min_y: f64, max_y: f64) -> Self {
        Self {
            vertices: vec![
                Point2D::new(min_x, min_y),
                Point2D::new(max_x, min_y),
                Point2D::new(max_x, max_y),
                Point2D::new(min_x, max_y),
            ],
        }
    }

    /// Shoelace signed area (positive for counter-clockwise winding).
    pub fn signed_area(&self) -> f64 {
        let n = self.vertices.len();
        if n < 3 {
            return 0.0;
        }
        let mut sum = 0.0;
        for i in 0..n {
            let a = self.vertices[i];
            let b = self.vertices[(i + 1) % n];
            sum += a.x * b.y - b.x * a.y;
        }
        0.5 * sum
    }

    pub fn area(&self) -> f64 {
        self.signed_area().abs()
    }

    pub fn is_valid(&self) -> bool {
        self.vertices.len() >= 3
            && self
                .vertices
                .iter()
                .all(|p| p.x.is_finite() && p.y.is_finite())
            && self.area() > 1e-6
    }

    pub fn bounding_box(&self) -> Option<BoundingBox> {
        let first = self.vertices.first()?;
        let mut min_x = first.x;
        let mut max_x = first.x;
        let mut min_y = first.y;
        let mut max_y = first.y;
        for p in &self.vertices[1..] {
            min_x = min_x.min(p.x);
            max_x = max_x.max(p.x);
            min_y = min_y.min(p.y);
            max_y = max_y.max(p.y);
        }
        Some(BoundingBox {
            min_x,
            max_x,
            min_y,
            max_y,
        })
    }

    /// Ray-casting point-in-polygon check with boundary tolerance.
    pub fn contains_point(&self, point: Point2D) -> bool {
        let n = self.vertices.len();
        if n < 3 {
            return false;
        }
        let mut inside = false;
        let mut j = n - 1;
        for i in 0..n {
            let vi = self.vertices[i];
            let vj = self.vertices[j];
            if point_on_segment(point, vj, vi, 1e-9) {
                return true;
            }
            let intersects = ((vi.y > point.y) != (vj.y > point.y))
                && (point.x < (vj.x - vi.x) * (point.y - vi.y) / (vj.y - vi.y) + vi.x);
            if intersects {
                inside = !inside;
            }
            j = i;
        }
        inside
    }
}

fn point_on_segment(p: Point2D, a: Point2D, b: Point2D, eps: f64) -> bool {
    let cross = (p.y - a.y) * (b.x - a.x) - (p.x - a.x) * (b.y - a.y);
    if cross.abs() > eps * a.distance_to(b).max(1.0) {
        return false;
    }
    let dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y);
    if dot < -eps {
        return false;
    }
    let len_sq = (b.x - a.x).powi(2) + (b.y - a.y).powi(2);
    dot <= len_sq + eps
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rectangle_area_and_containment() {
        let rect = Polygon2D::rect(-10.0, 10.0, -5.0, 5.0);
        assert!(rect.is_valid());
        assert!((rect.area() - 200.0).abs() < 1e-9);
        assert!(rect.contains_point(Point2D::new(0.0, 0.0)));
        assert!(rect.contains_point(Point2D::new(10.0, 5.0)));
        assert!(!rect.contains_point(Point2D::new(10.1, 0.0)));
    }

    #[test]
    fn ellipse_area_approximates_pi_ab() {
        let ellipse = Polygon2D::ellipse(0.0, 0.0, 12.0, 15.0, 64);
        let expected = std::f64::consts::PI * 12.0 * 15.0;
        assert!((ellipse.area() - expected).abs() / expected < 0.01);
        assert!(ellipse.contains_point(Point2D::new(0.0, 0.0)));
        assert!(!ellipse.contains_point(Point2D::new(13.0, 0.0)));
    }
}
