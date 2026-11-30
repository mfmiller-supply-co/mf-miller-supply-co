CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    source_origin TEXT,
    ip_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'received'
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
    ON contact_messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created
    ON contact_messages(ip_hash, created_at DESC);
