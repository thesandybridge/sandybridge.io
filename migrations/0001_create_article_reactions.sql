CREATE TABLE IF NOT EXISTS article_reaction_votes (
    slug TEXT NOT NULL,
    reaction TEXT NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (slug, reaction, voter_hash)
);

CREATE INDEX IF NOT EXISTS idx_article_reaction_votes_slug
    ON article_reaction_votes(slug);

CREATE INDEX IF NOT EXISTS idx_article_reaction_votes_voter_created
    ON article_reaction_votes(voter_hash, created_at DESC);

CREATE TABLE IF NOT EXISTS reaction_rate_limits (
    voter_hash TEXT NOT NULL,
    window_start TEXT NOT NULL,
    request_count INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (voter_hash, window_start)
);

CREATE INDEX IF NOT EXISTS idx_reaction_rate_limits_window
    ON reaction_rate_limits(window_start);
