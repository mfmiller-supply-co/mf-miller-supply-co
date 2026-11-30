use studio_demos::{ClubOption, ShotDispersionInput, compare_clubs, evaluate_shot_dispersion};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn studio_wasm_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[wasm_bindgen]
pub fn evaluate_shot_dispersion_json(input_json: &str) -> Result<String, JsValue> {
    let input: ShotDispersionInput = serde_json::from_str(input_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid ShotDispersionInput JSON: {err}")))?;
    let output = evaluate_shot_dispersion(&input);
    serde_json::to_string(&output)
        .map_err(|err| JsValue::from_str(&format!("Failed to serialize output: {err}")))
}

#[wasm_bindgen]
pub fn compare_clubs_json(input_json: &str, clubs_json: &str) -> Result<String, JsValue> {
    let input: ShotDispersionInput = serde_json::from_str(input_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid ShotDispersionInput JSON: {err}")))?;
    let clubs: Vec<ClubOption> = serde_json::from_str(clubs_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid ClubOption[] JSON: {err}")))?;
    let rows = compare_clubs(&input, &clubs);
    serde_json::to_string(&rows)
        .map_err(|err| JsValue::from_str(&format!("Failed to serialize club comparison: {err}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn json_roundtrip_contract_matches_native() {
        let input = ShotDispersionInput::default();
        let json = serde_json::to_string(&input).expect("serialize input");
        let parsed: ShotDispersionInput = serde_json::from_str(&json).expect("deserialize input");
        assert_eq!(input, parsed);
        let output = evaluate_shot_dispersion(&parsed);
        let out_json = serde_json::to_string(&output).expect("serialize output");
        assert!(out_json.contains("optimalAimLateralYards"));
        assert!(out_json.contains("densityGrid"));
    }
}
