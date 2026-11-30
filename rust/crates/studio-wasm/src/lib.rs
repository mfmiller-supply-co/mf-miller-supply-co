use studio_demos::sync::{
    LocalSyncAction, LocalSyncState, SyncPreset, apply_local_sync_action, build_sync_preset,
};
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

#[wasm_bindgen]
pub fn build_local_sync_preset_json(preset_json: &str) -> Result<String, JsValue> {
    let preset: SyncPreset = serde_json::from_str(preset_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid SyncPreset JSON: {err}")))?;
    let state = build_sync_preset(preset);
    serde_json::to_string(&state)
        .map_err(|err| JsValue::from_str(&format!("Failed to serialize LocalSyncState: {err}")))
}

#[wasm_bindgen]
pub fn apply_local_sync_action_json(
    state_json: &str,
    action_json: &str,
) -> Result<String, JsValue> {
    let state: LocalSyncState = serde_json::from_str(state_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid LocalSyncState JSON: {err}")))?;
    let action: LocalSyncAction = serde_json::from_str(action_json)
        .map_err(|err| JsValue::from_str(&format!("Invalid LocalSyncAction JSON: {err}")))?;
    let next = apply_local_sync_action(state, action);
    serde_json::to_string(&next)
        .map_err(|err| JsValue::from_str(&format!("Failed to serialize LocalSyncState: {err}")))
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

    #[test]
    fn local_sync_json_roundtrip_contract() {
        let state = build_sync_preset(SyncPreset::ConcurrentSameBlockConflict);
        let state_json = serde_json::to_string(&state).expect("serialize state");
        let parsed: LocalSyncState = serde_json::from_str(&state_json).expect("parse state");
        assert_eq!(state, parsed);
        let next = apply_local_sync_action(parsed, LocalSyncAction::ToggleLink { online: true });
        let reconciled = apply_local_sync_action(next, LocalSyncAction::Reconcile);
        let out_json = serde_json::to_string(&reconciled).expect("serialize reconciled");
        assert!(out_json.contains("stateFingerprint"));
        assert!(out_json.contains("conflictCopiesCreated"));
    }
}
