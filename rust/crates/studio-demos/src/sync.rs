#![forbid(unsafe_code)]

use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;

pub const LOCAL_SYNC_MODEL_DISCLAIMER: &str = "Illustrative Lamport-clock and conflict-copy synchronization simulator compiled to WebAssembly. Demonstrates causal ordering, field-level auto-merge, and non-destructive conflict preservation. Homeberry's full production yrs CRDT engine, HBSYNC01 E2EE envelopes, and self-hosted server are open source in homeberry-sync and homeberry-hub.";

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord, Hash)]
#[serde(rename_all = "snake_case")]
pub enum ReplicaId {
    Iphone,
    Mac,
}

impl ReplicaId {
    pub fn as_str(self) -> &'static str {
        match self {
            ReplicaId::Mac => "mac",
            ReplicaId::Iphone => "iphone",
        }
    }

    pub fn display_name(self) -> &'static str {
        match self {
            ReplicaId::Mac => "Kitchen Mac",
            ReplicaId::Iphone => "Pocket iPhone",
        }
    }

    /// Deterministic replica tie-breaker when two concurrent edits share the same Lamport clock.
    fn tie_rank(self) -> u8 {
        match self {
            ReplicaId::Iphone => 1,
            ReplicaId::Mac => 2,
        }
    }
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum SyncPreset {
    FreshBaseline,
    CleanOfflineMerge,
    OrthogonalFieldMerge,
    ConcurrentSameBlockConflict,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct DocumentBlock {
    pub id: String,
    pub text: String,
    pub checked: bool,
    pub created_lamport: u64,
    pub text_lamport: u64,
    pub text_by: ReplicaId,
    pub text_revision: u64,
    pub checked_lamport: u64,
    pub checked_by: ReplicaId,
    pub conflict_of: Option<String>,
    pub dismissed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum SyncOperationKind {
    UpdateText {
        #[serde(rename = "blockId")]
        block_id: String,
        text: String,
        #[serde(rename = "baseRevision")]
        base_revision: u64,
    },
    ToggleChecked {
        #[serde(rename = "blockId")]
        block_id: String,
        checked: bool,
    },
    AddBlock {
        #[serde(rename = "blockId")]
        block_id: String,
        text: String,
    },
    AdoptConflict {
        #[serde(rename = "conflictBlockId")]
        conflict_block_id: String,
        #[serde(rename = "parentBlockId")]
        parent_block_id: String,
        text: String,
        #[serde(rename = "baseRevision")]
        base_revision: u64,
    },
    DismissConflict {
        #[serde(rename = "conflictBlockId")]
        conflict_block_id: String,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SyncOperation {
    pub op_id: String,
    pub replica: ReplicaId,
    pub lamport: u64,
    pub kind: SyncOperationKind,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct DeviceReplica {
    pub id: ReplicaId,
    pub label: String,
    pub online: bool,
    pub lamport_clock: u64,
    pub blocks: Vec<DocumentBlock>,
    pub outbox: Vec<SyncOperation>,
    pub applied_op_ids: Vec<String>,
    pub state_fingerprint: String,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum SyncLogSeverity {
    Info,
    AutoMerge,
    ConflictPreserved,
    Warning,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SyncLogEntry {
    pub seq: u64,
    pub lamport: u64,
    pub actor: String,
    pub severity: SyncLogSeverity,
    pub summary: String,
    pub detail: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SyncMetrics {
    pub converged: bool,
    pub pending_ops_total: usize,
    pub active_conflicts: usize,
    pub auto_merges: usize,
    pub conflict_copies_created: usize,
    pub reconciliations: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct LocalSyncState {
    pub preset: SyncPreset,
    pub devices: Vec<DeviceReplica>,
    pub merge_log: Vec<SyncLogEntry>,
    pub metrics: SyncMetrics,
    pub model_disclaimer: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum LocalSyncAction {
    LoadPreset {
        preset: SyncPreset,
    },
    SetOnline {
        replica: ReplicaId,
        online: bool,
    },
    ToggleLink {
        online: bool,
    },
    EditBlock {
        replica: ReplicaId,
        #[serde(rename = "blockId")]
        block_id: String,
        text: String,
    },
    ToggleChecked {
        replica: ReplicaId,
        #[serde(rename = "blockId")]
        block_id: String,
    },
    AddBlock {
        replica: ReplicaId,
        text: String,
    },
    Reconcile,
    AdoptConflict {
        replica: ReplicaId,
        #[serde(rename = "conflictBlockId")]
        conflict_block_id: String,
    },
    DismissConflict {
        replica: ReplicaId,
        #[serde(rename = "conflictBlockId")]
        conflict_block_id: String,
    },
}

/// Deterministic FNV-1a 64-bit hash over canonical visible block state.
/// Allows both humans and tests to verify byte-for-byte convergence across devices.
fn compute_state_fingerprint(blocks: &[DocumentBlock]) -> String {
    let mut hash: u64 = 0xcbf29ce484222325;
    let prime: u64 = 0x100000001b3;

    let mut feed = |bytes: &[u8]| {
        for &b in bytes {
            hash ^= u64::from(b);
            hash = hash.wrapping_mul(prime);
        }
        hash ^= 0xff;
        hash = hash.wrapping_mul(prime);
    };

    for block in blocks {
        if block.dismissed {
            continue;
        }
        feed(block.id.as_bytes());
        feed(block.text.as_bytes());
        feed(&[u8::from(block.checked)]);
        feed(&block.text_lamport.to_le_bytes());
        feed(block.text_by.as_str().as_bytes());
        feed(&block.checked_lamport.to_le_bytes());
        feed(block.checked_by.as_str().as_bytes());
        if let Some(parent) = &block.conflict_of {
            feed(parent.as_bytes());
        }
    }

    format!("{hash:016x}")
}

fn canonicalize_blocks(blocks: &mut Vec<DocumentBlock>) {
    let mut roots: Vec<DocumentBlock> = blocks
        .iter()
        .filter(|b| b.conflict_of.is_none())
        .cloned()
        .collect();
    let mut conflicts: Vec<DocumentBlock> = blocks
        .iter()
        .filter(|b| b.conflict_of.is_some())
        .cloned()
        .collect();

    roots.sort_by(|a, b| {
        a.created_lamport
            .cmp(&b.created_lamport)
            .then_with(|| a.id.cmp(&b.id))
    });
    conflicts.sort_by(|a, b| a.id.cmp(&b.id));

    let mut ordered = Vec::with_capacity(roots.len() + conflicts.len());
    for root in roots {
        let root_id = root.id.clone();
        ordered.push(root);
        for conflict in conflicts
            .iter()
            .filter(|c| c.conflict_of.as_deref() == Some(root_id.as_str()))
        {
            ordered.push(conflict.clone());
        }
    }
    // Keep any orphaned conflicts deterministically at the tail
    for conflict in conflicts {
        if !ordered.iter().any(|b| b.id == conflict.id) {
            ordered.push(conflict);
        }
    }
    *blocks = ordered;
}

fn refresh_device(device: &mut DeviceReplica) {
    canonicalize_blocks(&mut device.blocks);
    device.state_fingerprint = compute_state_fingerprint(&device.blocks);
}

fn refresh_metrics(state: &mut LocalSyncState) {
    for device in &mut state.devices {
        refresh_device(device);
    }

    let converged = state.devices.len() >= 2
        && state.devices[0].state_fingerprint == state.devices[1].state_fingerprint
        && state.devices.iter().all(|d| d.outbox.is_empty());

    let pending_ops_total: usize = state.devices.iter().map(|d| d.outbox.len()).sum();

    let mut unique_conflicts = BTreeSet::new();
    for device in &state.devices {
        for block in &device.blocks {
            if block.conflict_of.is_some() && !block.dismissed {
                unique_conflicts.insert(block.id.clone());
            }
        }
    }

    state.metrics.converged = converged;
    state.metrics.pending_ops_total = pending_ops_total;
    state.metrics.active_conflicts = unique_conflicts.len();
}

fn push_log(
    state: &mut LocalSyncState,
    lamport: u64,
    actor: impl Into<String>,
    severity: SyncLogSeverity,
    summary: impl Into<String>,
    detail: impl Into<String>,
) {
    let seq = state.merge_log.last().map_or(1, |entry| entry.seq + 1);
    state.merge_log.push(SyncLogEntry {
        seq,
        lamport,
        actor: actor.into(),
        severity,
        summary: summary.into(),
        detail: detail.into(),
    });
    if state.merge_log.len() > 60 {
        let excess = state.merge_log.len() - 60;
        state.merge_log.drain(0..excess);
    }
}

fn baseline_blocks() -> Vec<DocumentBlock> {
    vec![
        DocumentBlock {
            id: "b1".to_string(),
            text: "Saturday soccer carpool leaves at 8:30 AM".to_string(),
            checked: false,
            created_lamport: 1,
            text_lamport: 1,
            text_by: ReplicaId::Mac,
            text_revision: 1,
            checked_lamport: 1,
            checked_by: ReplicaId::Mac,
            conflict_of: None,
            dismissed: false,
        },
        DocumentBlock {
            id: "b2".to_string(),
            text: "Pick up cider and sourdough at Easton market".to_string(),
            checked: false,
            created_lamport: 2,
            text_lamport: 2,
            text_by: ReplicaId::Mac,
            text_revision: 1,
            checked_lamport: 2,
            checked_by: ReplicaId::Mac,
            conflict_of: None,
            dismissed: false,
        },
        DocumentBlock {
            id: "b3".to_string(),
            text: "Order furnace filters (20x25x4 MERV 11)".to_string(),
            checked: true,
            created_lamport: 3,
            text_lamport: 3,
            text_by: ReplicaId::Iphone,
            text_revision: 1,
            checked_lamport: 3,
            checked_by: ReplicaId::Iphone,
            conflict_of: None,
            dismissed: false,
        },
    ]
}

fn new_fresh_state(preset: SyncPreset) -> LocalSyncState {
    let blocks = baseline_blocks();
    let mut mac = DeviceReplica {
        id: ReplicaId::Mac,
        label: ReplicaId::Mac.display_name().to_string(),
        online: true,
        lamport_clock: 3,
        blocks: blocks.clone(),
        outbox: Vec::new(),
        applied_op_ids: Vec::new(),
        state_fingerprint: String::new(),
    };
    let mut iphone = DeviceReplica {
        id: ReplicaId::Iphone,
        label: ReplicaId::Iphone.display_name().to_string(),
        online: true,
        lamport_clock: 3,
        blocks,
        outbox: Vec::new(),
        applied_op_ids: Vec::new(),
        state_fingerprint: String::new(),
    };
    refresh_device(&mut mac);
    refresh_device(&mut iphone);

    let mut state = LocalSyncState {
        preset,
        devices: vec![mac, iphone],
        merge_log: vec![SyncLogEntry {
            seq: 1,
            lamport: 3,
            actor: "Homeberry Hub".to_string(),
            severity: SyncLogSeverity::Info,
            summary: "Both devices initialized at Lamport clock t=3".to_string(),
            detail: "Kitchen Mac and Pocket iPhone share identical local SQLite snapshots with matching state fingerprints.".to_string(),
        }],
        metrics: SyncMetrics {
            converged: true,
            pending_ops_total: 0,
            active_conflicts: 0,
            auto_merges: 0,
            conflict_copies_created: 0,
            reconciliations: 0,
        },
        model_disclaimer: LOCAL_SYNC_MODEL_DISCLAIMER.to_string(),
    };
    refresh_metrics(&mut state);
    state
}

fn device_mut(state: &mut LocalSyncState, replica: ReplicaId) -> Option<&mut DeviceReplica> {
    state.devices.iter_mut().find(|d| d.id == replica)
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum ApplyOutcome {
    DuplicateSkipped,
    AppliedCleanly,
    ConflictCopyPreserved,
}

fn lww_wins(
    incoming_lamport: u64,
    incoming_replica: ReplicaId,
    current_lamport: u64,
    current_replica: ReplicaId,
) -> bool {
    (incoming_lamport, incoming_replica.tie_rank()) > (current_lamport, current_replica.tie_rank())
}

fn apply_operation_to_device(
    device: &mut DeviceReplica,
    op: &SyncOperation,
    is_remote: bool,
) -> ApplyOutcome {
    if device.applied_op_ids.contains(&op.op_id) {
        return ApplyOutcome::DuplicateSkipped;
    }

    device.applied_op_ids.push(op.op_id.clone());
    if is_remote {
        device.lamport_clock = device.lamport_clock.max(op.lamport) + 1;
    } else {
        device.lamport_clock = device.lamport_clock.max(op.lamport);
    }

    match &op.kind {
        SyncOperationKind::UpdateText {
            block_id,
            text,
            base_revision,
        } => {
            let trimmed = text.trim();
            if trimmed.is_empty() {
                return ApplyOutcome::AppliedCleanly;
            }
            let mut pending_conflict: Option<DocumentBlock> = None;
            if let Some(block) = device.blocks.iter_mut().find(|b| b.id == *block_id) {
                let is_concurrent_conflict = is_remote
                    && block.text_revision > *base_revision
                    && block.text_by != op.replica
                    && block.text != trimmed;

                if is_concurrent_conflict {
                    let incoming_wins =
                        lww_wins(op.lamport, op.replica, block.text_lamport, block.text_by);

                    let (loser_replica, loser_lamport, loser_text) = if incoming_wins {
                        let prev = (block.text_by, block.text_lamport, block.text.clone());
                        block.text = trimmed.to_string();
                        block.text_lamport = op.lamport;
                        block.text_by = op.replica;
                        prev
                    } else {
                        (op.replica, op.lamport, trimmed.to_string())
                    };

                    block.text_revision = block.text_revision.max(*base_revision + 1) + 1;

                    let conflict_id = format!(
                        "{block_id}-conflict-{}-{loser_lamport}",
                        loser_replica.as_str()
                    );
                    pending_conflict = Some(DocumentBlock {
                        id: conflict_id,
                        text: loser_text,
                        checked: block.checked,
                        created_lamport: loser_lamport,
                        text_lamport: loser_lamport,
                        text_by: loser_replica,
                        text_revision: 1,
                        checked_lamport: block.checked_lamport,
                        checked_by: block.checked_by,
                        conflict_of: Some(block_id.clone()),
                        dismissed: false,
                    });
                } else if !is_remote
                    || lww_wins(op.lamport, op.replica, block.text_lamport, block.text_by)
                {
                    block.text = trimmed.to_string();
                    block.text_lamport = op.lamport;
                    block.text_by = op.replica;
                    block.text_revision = block.text_revision.max(*base_revision) + 1;
                }
            }
            if let Some(conflict_block) = pending_conflict {
                if !device.blocks.iter().any(|b| b.id == conflict_block.id) {
                    device.blocks.push(conflict_block);
                }
                return ApplyOutcome::ConflictCopyPreserved;
            }
            ApplyOutcome::AppliedCleanly
        }
        SyncOperationKind::ToggleChecked { block_id, checked } => {
            if let Some(block) = device.blocks.iter_mut().find(|b| b.id == *block_id)
                && (!is_remote
                    || lww_wins(
                        op.lamport,
                        op.replica,
                        block.checked_lamport,
                        block.checked_by,
                    ))
            {
                block.checked = *checked;
                block.checked_lamport = op.lamport;
                block.checked_by = op.replica;
            }
            ApplyOutcome::AppliedCleanly
        }
        SyncOperationKind::AddBlock { block_id, text } => {
            let trimmed = text.trim();
            if !trimmed.is_empty() && !device.blocks.iter().any(|b| b.id == *block_id) {
                device.blocks.push(DocumentBlock {
                    id: block_id.clone(),
                    text: trimmed.to_string(),
                    checked: false,
                    created_lamport: op.lamport,
                    text_lamport: op.lamport,
                    text_by: op.replica,
                    text_revision: 1,
                    checked_lamport: op.lamport,
                    checked_by: op.replica,
                    conflict_of: None,
                    dismissed: false,
                });
            }
            ApplyOutcome::AppliedCleanly
        }
        SyncOperationKind::AdoptConflict {
            conflict_block_id,
            parent_block_id,
            text,
            base_revision,
        } => {
            if let Some(parent) = device.blocks.iter_mut().find(|b| b.id == *parent_block_id)
                && (!is_remote
                    || lww_wins(op.lamport, op.replica, parent.text_lamport, parent.text_by))
            {
                parent.text = text.clone();
                parent.text_lamport = op.lamport;
                parent.text_by = op.replica;
                parent.text_revision = parent.text_revision.max(*base_revision) + 1;
            }
            if let Some(conflict) = device
                .blocks
                .iter_mut()
                .find(|b| b.id == *conflict_block_id)
            {
                conflict.dismissed = true;
            }
            ApplyOutcome::AppliedCleanly
        }
        SyncOperationKind::DismissConflict { conflict_block_id } => {
            if let Some(conflict) = device
                .blocks
                .iter_mut()
                .find(|b| b.id == *conflict_block_id)
            {
                conflict.dismissed = true;
            }
            ApplyOutcome::AppliedCleanly
        }
    }
}

fn reconcile_devices(state: &mut LocalSyncState) {
    let all_online = state.devices.iter().all(|d| d.online);
    if !all_online {
        let offline_names: Vec<String> = state
            .devices
            .iter()
            .filter(|d| !d.online)
            .map(|d| d.label.clone())
            .collect();
        let max_clock = state
            .devices
            .iter()
            .map(|d| d.lamport_clock)
            .max()
            .unwrap_or(0);
        push_log(
            state,
            max_clock,
            "Homeberry Hub",
            SyncLogSeverity::Warning,
            format!("Sync deferred — {} offline", offline_names.join(" & ")),
            "Operations remain durably queued in each device's local outbox until connectivity returns.".to_string(),
        );
        refresh_metrics(state);
        return;
    }

    let mac_ops = state.devices[0].outbox.clone();
    let iphone_ops = state.devices[1].outbox.clone();

    if mac_ops.is_empty() && iphone_ops.is_empty() {
        let max_clock = state
            .devices
            .iter()
            .map(|d| d.lamport_clock)
            .max()
            .unwrap_or(0);
        push_log(
            state,
            max_clock,
            "Homeberry Hub",
            SyncLogSeverity::Info,
            "Reconciliation check: already converged".to_string(),
            "Both devices report zero queued operations and identical state fingerprints."
                .to_string(),
        );
        refresh_metrics(state);
        return;
    }

    let mut clean_merges = 0usize;
    let mut conflicts_detected = 0usize;

    // Deliver Pocket iPhone ops to Kitchen Mac
    for op in &iphone_ops {
        match apply_operation_to_device(&mut state.devices[0], op, true) {
            ApplyOutcome::AppliedCleanly => clean_merges += 1,
            ApplyOutcome::ConflictCopyPreserved => conflicts_detected += 1,
            ApplyOutcome::DuplicateSkipped => {}
        }
    }

    // Deliver Kitchen Mac ops to Pocket iPhone
    for op in &mac_ops {
        match apply_operation_to_device(&mut state.devices[1], op, true) {
            ApplyOutcome::AppliedCleanly => clean_merges += 1,
            ApplyOutcome::ConflictCopyPreserved => conflicts_detected += 1,
            ApplyOutcome::DuplicateSkipped => {}
        }
    }

    // Clear delivered outboxes and align reconciliation tick
    state.devices[0].outbox.clear();
    state.devices[1].outbox.clear();
    state.metrics.reconciliations += 1;

    // Because each conflict is detected symmetrically on both replicas, divide by 2 for logical count
    let unique_conflict_events = conflicts_detected.div_ceil(2);
    let logical_auto_merges = clean_merges.div_ceil(2);
    state.metrics.auto_merges += logical_auto_merges;
    state.metrics.conflict_copies_created += unique_conflict_events;

    refresh_metrics(state);

    let max_clock = state
        .devices
        .iter()
        .map(|d| d.lamport_clock)
        .max()
        .unwrap_or(0);
    let fp = state.devices[0].state_fingerprint.clone();

    if unique_conflict_events > 0 {
        push_log(
            state,
            max_clock,
            "Homeberry Hub",
            SyncLogSeverity::ConflictPreserved,
            format!(
                "Reconciled {} ops — {} concurrent edit preserved as conflict copy",
                mac_ops.len() + iphone_ops.len(),
                unique_conflict_events
            ),
            format!(
                "Deterministic Lamport + replica tie-breaker selected the canonical block text and preserved the losing revision inline. Both devices converged to fingerprint {fp}."
            ),
        );
    } else {
        push_log(
            state,
            max_clock,
            "Homeberry Hub",
            SyncLogSeverity::AutoMerge,
            format!(
                "Auto-merged {} queued operations cleanly",
                mac_ops.len() + iphone_ops.len()
            ),
            format!(
                "Zero overlapping text edits detected. Both replicas converged cleanly to fingerprint {fp}."
            ),
        );
    }
}

pub fn build_sync_preset(preset: SyncPreset) -> LocalSyncState {
    let mut state = new_fresh_state(preset);

    match preset {
        SyncPreset::FreshBaseline => state,
        SyncPreset::CleanOfflineMerge => {
            state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: false });
            state = apply_local_sync_action(
                state,
                LocalSyncAction::EditBlock {
                    replica: ReplicaId::Mac,
                    block_id: "b1".to_string(),
                    text: "Saturday soccer carpool leaves at 8:15 AM (bring camp chairs)"
                        .to_string(),
                },
            );
            state = apply_local_sync_action(
                state,
                LocalSyncAction::AddBlock {
                    replica: ReplicaId::Iphone,
                    text: "Stop at Lehigh Valley Co-op for whole beans".to_string(),
                },
            );
            state
        }
        SyncPreset::OrthogonalFieldMerge => {
            state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: false });
            state = apply_local_sync_action(
                state,
                LocalSyncAction::EditBlock {
                    replica: ReplicaId::Mac,
                    block_id: "b2".to_string(),
                    text: "Pick up honeycrisp cider and country sourdough at Easton market"
                        .to_string(),
                },
            );
            state = apply_local_sync_action(
                state,
                LocalSyncAction::ToggleChecked {
                    replica: ReplicaId::Iphone,
                    block_id: "b2".to_string(),
                },
            );
            state
        }
        SyncPreset::ConcurrentSameBlockConflict => {
            state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: false });
            state = apply_local_sync_action(
                state,
                LocalSyncAction::EditBlock {
                    replica: ReplicaId::Mac,
                    block_id: "b2".to_string(),
                    text: "Pick up cider, sourdough, and sharp cheddar at Easton market"
                        .to_string(),
                },
            );
            state = apply_local_sync_action(
                state,
                LocalSyncAction::EditBlock {
                    replica: ReplicaId::Iphone,
                    block_id: "b2".to_string(),
                    text: "Pick up cider and pasture eggs before 10:30 AM".to_string(),
                },
            );
            state
        }
    }
}

pub fn apply_local_sync_action(
    mut state: LocalSyncState,
    action: LocalSyncAction,
) -> LocalSyncState {
    match action {
        LocalSyncAction::LoadPreset { preset } => return build_sync_preset(preset),
        LocalSyncAction::SetOnline { replica, online } => {
            let mut clock = 0;
            if let Some(dev) = device_mut(&mut state, replica) {
                dev.online = online;
                clock = dev.lamport_clock;
            }
            push_log(
                &mut state,
                clock,
                replica.display_name(),
                SyncLogSeverity::Info,
                if online {
                    format!("{} reconnected to relay", replica.display_name())
                } else {
                    format!("{} switched offline", replica.display_name())
                },
                if online {
                    "Queued local operations are ready to reconcile.".to_string()
                } else {
                    "Local writes continue immediately against the device store and buffer in the outbox.".to_string()
                },
            );
        }
        LocalSyncAction::ToggleLink { online } => {
            for dev in &mut state.devices {
                dev.online = online;
            }
            let max_clock = state
                .devices
                .iter()
                .map(|d| d.lamport_clock)
                .max()
                .unwrap_or(0);
            push_log(
                &mut state,
                max_clock,
                "Network Link",
                SyncLogSeverity::Info,
                if online {
                    "Link restored — both devices online".to_string()
                } else {
                    "Network partitioned — both devices working offline".to_string()
                },
                if online {
                    "Click Reconcile Devices to exchange queued outbox operations.".to_string()
                } else {
                    "Edits on Kitchen Mac and Pocket iPhone will advance independent Lamport clocks.".to_string()
                },
            );
        }
        LocalSyncAction::EditBlock {
            replica,
            block_id,
            text,
        } => {
            let trimmed = text.trim().to_string();
            if trimmed.is_empty() {
                refresh_metrics(&mut state);
                return state;
            }
            let mut created_op: Option<SyncOperation> = None;
            if let Some(dev) = device_mut(&mut state, replica)
                && let Some(existing) = dev.blocks.iter().find(|b| b.id == block_id)
            {
                if existing.text == trimmed {
                    refresh_metrics(&mut state);
                    return state;
                }
                let base_revision = existing.text_revision;
                let next_clock = dev.lamport_clock + 1;
                let op = SyncOperation {
                    op_id: format!("{}-{next_clock}", replica.as_str()),
                    replica,
                    lamport: next_clock,
                    kind: SyncOperationKind::UpdateText {
                        block_id: block_id.clone(),
                        text: trimmed.clone(),
                        base_revision,
                    },
                };
                apply_operation_to_device(dev, &op, false);
                dev.outbox.push(op.clone());
                created_op = Some(op);
            }
            if let Some(op) = created_op {
                push_log(
                    &mut state,
                    op.lamport,
                    replica.display_name(),
                    SyncLogSeverity::Info,
                    format!("Edited block {block_id} (t={})", op.lamport),
                    format!("Queued op {} in local outbox: \"{}\"", op.op_id, trimmed),
                );
            }
        }
        LocalSyncAction::ToggleChecked { replica, block_id } => {
            let mut created_op: Option<(SyncOperation, bool)> = None;
            if let Some(dev) = device_mut(&mut state, replica)
                && let Some(existing) = dev.blocks.iter().find(|b| b.id == block_id)
            {
                let next_checked = !existing.checked;
                let next_clock = dev.lamport_clock + 1;
                let op = SyncOperation {
                    op_id: format!("{}-{next_clock}", replica.as_str()),
                    replica,
                    lamport: next_clock,
                    kind: SyncOperationKind::ToggleChecked {
                        block_id: block_id.clone(),
                        checked: next_checked,
                    },
                };
                apply_operation_to_device(dev, &op, false);
                dev.outbox.push(op.clone());
                created_op = Some((op, next_checked));
            }
            if let Some((op, next_checked)) = created_op {
                push_log(
                    &mut state,
                    op.lamport,
                    replica.display_name(),
                    SyncLogSeverity::Info,
                    format!(
                        "{} block {block_id} (t={})",
                        if next_checked { "Checked" } else { "Unchecked" },
                        op.lamport
                    ),
                    format!(
                        "Field-scoped toggle queued as {} — merges cleanly alongside remote text edits.",
                        op.op_id
                    ),
                );
            }
        }
        LocalSyncAction::AddBlock { replica, text } => {
            let trimmed = text.trim().to_string();
            if trimmed.is_empty() {
                refresh_metrics(&mut state);
                return state;
            }
            let mut created_op: Option<(SyncOperation, String)> = None;
            if let Some(dev) = device_mut(&mut state, replica) {
                let next_clock = dev.lamport_clock + 1;
                let block_id = format!("b-{}-{next_clock}", replica.as_str());
                let op = SyncOperation {
                    op_id: format!("{}-{next_clock}", replica.as_str()),
                    replica,
                    lamport: next_clock,
                    kind: SyncOperationKind::AddBlock {
                        block_id: block_id.clone(),
                        text: trimmed.clone(),
                    },
                };
                apply_operation_to_device(dev, &op, false);
                dev.outbox.push(op.clone());
                created_op = Some((op, block_id));
            }
            if let Some((op, block_id)) = created_op {
                push_log(
                    &mut state,
                    op.lamport,
                    replica.display_name(),
                    SyncLogSeverity::Info,
                    format!("Added block {block_id} (t={})", op.lamport),
                    format!("Appended \"{}\" locally and queued {}.", trimmed, op.op_id),
                );
            }
        }
        LocalSyncAction::Reconcile => {
            reconcile_devices(&mut state);
            return state;
        }
        LocalSyncAction::AdoptConflict {
            replica,
            conflict_block_id,
        } => {
            let mut created_op: Option<(SyncOperation, String)> = None;
            if let Some(dev) = device_mut(&mut state, replica)
                && let Some(conflict) = dev
                    .blocks
                    .iter()
                    .find(|b| b.id == conflict_block_id && !b.dismissed)
                    .cloned()
                && let Some(parent_id) = conflict.conflict_of.clone()
                && let Some(parent) = dev.blocks.iter().find(|b| b.id == parent_id)
            {
                let base_revision = parent.text_revision;
                let next_clock = dev.lamport_clock + 1;
                let op = SyncOperation {
                    op_id: format!("{}-{next_clock}", replica.as_str()),
                    replica,
                    lamport: next_clock,
                    kind: SyncOperationKind::AdoptConflict {
                        conflict_block_id: conflict_block_id.clone(),
                        parent_block_id: parent_id.clone(),
                        text: conflict.text.clone(),
                        base_revision,
                    },
                };
                apply_operation_to_device(dev, &op, false);
                dev.outbox.push(op.clone());
                created_op = Some((op, parent_id));
            }
            if let Some((op, parent_id)) = created_op {
                push_log(
                    &mut state,
                    op.lamport,
                    replica.display_name(),
                    SyncLogSeverity::AutoMerge,
                    format!("Adopted conflict copy onto {parent_id}"),
                    format!(
                        "Promoted preserved text to {parent_id} and queued {} to dismiss the conflict copy across peers.",
                        op.op_id
                    ),
                );
            }
        }
        LocalSyncAction::DismissConflict {
            replica,
            conflict_block_id,
        } => {
            let mut created_op: Option<SyncOperation> = None;
            if let Some(dev) = device_mut(&mut state, replica)
                && dev
                    .blocks
                    .iter()
                    .any(|b| b.id == conflict_block_id && !b.dismissed)
            {
                let next_clock = dev.lamport_clock + 1;
                let op = SyncOperation {
                    op_id: format!("{}-{next_clock}", replica.as_str()),
                    replica,
                    lamport: next_clock,
                    kind: SyncOperationKind::DismissConflict {
                        conflict_block_id: conflict_block_id.clone(),
                    },
                };
                apply_operation_to_device(dev, &op, false);
                dev.outbox.push(op.clone());
                created_op = Some(op);
            }
            if let Some(op) = created_op {
                push_log(
                    &mut state,
                    op.lamport,
                    replica.display_name(),
                    SyncLogSeverity::Info,
                    format!("Dismissed conflict copy {conflict_block_id}"),
                    format!(
                        "Kept canonical text and queued {} to clear the conflict copy across peers.",
                        op.op_id
                    ),
                );
            }
        }
    }

    refresh_metrics(&mut state);
    state
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clean_offline_merge_converges_without_conflicts() {
        let mut state = build_sync_preset(SyncPreset::CleanOfflineMerge);
        assert!(!state.metrics.converged);
        assert_eq!(state.metrics.pending_ops_total, 2);

        state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: true });
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);

        assert!(state.metrics.converged);
        assert_eq!(state.metrics.active_conflicts, 0);
        assert_eq!(
            state.devices[0].state_fingerprint,
            state.devices[1].state_fingerprint
        );
        assert_eq!(state.devices[0].blocks, state.devices[1].blocks);
        assert_eq!(state.devices[0].blocks.len(), 4);
    }

    #[test]
    fn orthogonal_field_edits_on_same_block_auto_merge() {
        let mut state = build_sync_preset(SyncPreset::OrthogonalFieldMerge);
        state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: true });
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);

        assert!(state.metrics.converged);
        assert_eq!(state.metrics.active_conflicts, 0);
        assert_eq!(state.devices[0].blocks, state.devices[1].blocks);

        let b2 = state.devices[0]
            .blocks
            .iter()
            .find(|b| b.id == "b2")
            .expect("b2 exists");
        assert!(b2.checked, "iPhone check toggle should be preserved");
        assert!(
            b2.text.contains("honeycrisp cider"),
            "Mac text edit should be preserved"
        );
    }

    #[test]
    fn concurrent_same_block_edits_preserve_conflict_copy_and_converge() {
        let mut state = build_sync_preset(SyncPreset::ConcurrentSameBlockConflict);
        state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: true });
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);

        assert!(state.metrics.converged);
        assert_eq!(state.metrics.active_conflicts, 1);
        assert_eq!(
            state.devices[0].state_fingerprint,
            state.devices[1].state_fingerprint
        );
        assert_eq!(state.devices[0].blocks, state.devices[1].blocks);

        let conflict = state.devices[0]
            .blocks
            .iter()
            .find(|b| b.conflict_of.as_deref() == Some("b2") && !b.dismissed)
            .expect("conflict copy must be preserved");
        assert!(conflict.text.contains("pasture eggs"));

        // Adopting the conflict copy on one device and reconciling clears it on both
        let conflict_id = conflict.id.clone();
        state = apply_local_sync_action(
            state,
            LocalSyncAction::AdoptConflict {
                replica: ReplicaId::Iphone,
                conflict_block_id: conflict_id,
            },
        );
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);

        assert!(state.metrics.converged);
        assert_eq!(state.metrics.active_conflicts, 0);
        assert_eq!(state.devices[0].blocks, state.devices[1].blocks);
        let b2 = state.devices[0]
            .blocks
            .iter()
            .find(|b| b.id == "b2")
            .expect("b2 exists");
        assert!(b2.text.contains("pasture eggs"));
    }

    #[test]
    fn reconcile_while_offline_preserves_outboxes() {
        let mut state = build_sync_preset(SyncPreset::CleanOfflineMerge);
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);
        assert!(!state.metrics.converged);
        assert_eq!(state.metrics.pending_ops_total, 2);
        assert_eq!(state.metrics.reconciliations, 0);
    }

    #[test]
    fn reconcile_is_idempotent() {
        let mut state = build_sync_preset(SyncPreset::ConcurrentSameBlockConflict);
        state = apply_local_sync_action(state, LocalSyncAction::ToggleLink { online: true });
        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);
        let fp_first = state.devices[0].state_fingerprint.clone();
        let blocks_first = state.devices[0].blocks.clone();

        state = apply_local_sync_action(state, LocalSyncAction::Reconcile);
        assert_eq!(state.devices[0].state_fingerprint, fp_first);
        assert_eq!(state.devices[0].blocks, blocks_first);
    }
}
