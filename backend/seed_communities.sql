-- Community reference rows from Phase-I report, Table 10.
-- These are names and area types only; no coordinates or waste quantities are invented.
-- Safe to run more than once: existing names are left unchanged.

BEGIN;

INSERT INTO communities (name, area_type) VALUES
    ('Alpha I', 'residential'),
    ('Alpha II', 'residential'),
    ('Beta I', 'residential'),
    ('Beta II', 'residential'),
    ('Gamma I', 'residential'),
    ('Gamma II', 'residential'),
    ('Delta', 'residential'),
    ('Zeta / Zu', 'residential'),
    ('Chi-Phi', 'residential'),
    ('Ecotech I', 'industrial'),
    ('Ecotech II', 'industrial'),
    ('Ecotech III', 'industrial'),
    ('Surajpur Industrial Area', 'industrial')
ON CONFLICT (name) DO NOTHING;

COMMIT;
