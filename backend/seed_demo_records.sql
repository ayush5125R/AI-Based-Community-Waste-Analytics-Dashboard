-- Synthetic demonstration data for the AI-Based Community Waste Analytics Dashboard.
-- All coordinates and quantities below are invented placeholders, not measured data
-- and not official community locations. Every waste row is marked is_synthetic=TRUE.
-- Run after schema.sql and seed_communities.sql. Safe to run more than once.

BEGIN;

-- One point for each of the four municipal waste streams in each of 13 units.
-- These coordinates are schematic and should never be presented as actual locations.
WITH demo_sites (name, site_no, longitude, latitude) AS (
    VALUES
        ('Alpha I', 1, 77.5000, 28.4700),
        ('Alpha II', 2, 77.5060, 28.4720),
        ('Beta I', 3, 77.5120, 28.4740),
        ('Beta II', 4, 77.5180, 28.4760),
        ('Gamma I', 5, 77.5040, 28.4820),
        ('Gamma II', 6, 77.5100, 28.4840),
        ('Delta', 7, 77.5160, 28.4860),
        ('Zeta / Zu', 8, 77.5220, 28.4880),
        ('Chi-Phi', 9, 77.5280, 28.4900),
        ('Ecotech I', 10, 77.5500, 28.5300),
        ('Ecotech II', 11, 77.5560, 28.5320),
        ('Ecotech III', 12, 77.5620, 28.5340),
        ('Surajpur Industrial Area', 13, 77.5450, 28.5400)
), demo_streams (stream, base_quantity, longitude_offset, latitude_offset) AS (
    VALUES
        ('wet', 25.00::NUMERIC, 0.00000, 0.00000),
        ('dry', 12.00::NUMERIC, 0.00020, 0.00015),
        ('sanitary', 4.00::NUMERIC, -0.00015, 0.00010),
        ('special-care', 2.00::NUMERIC, 0.00010, -0.00020)
)
INSERT INTO waste_records
    (community_id, recorded_at, stream, quantity_kg, location, is_synthetic)
SELECT
    c.community_id,
    TIMESTAMPTZ '2026-10-01 09:00:00+05:30',
    s.stream,
    s.base_quantity + d.site_no,
    ST_SetSRID(
        ST_MakePoint(d.longitude + s.longitude_offset,
                     d.latitude + s.latitude_offset),
        4326
    ),
    TRUE
FROM demo_sites d
JOIN communities c ON c.name = d.name
CROSS JOIN demo_streams s
WHERE NOT EXISTS (
    SELECT 1
    FROM waste_records existing
    WHERE existing.community_id = c.community_id
      AND existing.recorded_at = TIMESTAMPTZ '2026-10-01 09:00:00+05:30'
      AND existing.stream = s.stream
      AND existing.is_synthetic = TRUE
);

-- One explicitly synthetic industrial-material example per industrial unit.
WITH demo_industrial_sites (name, longitude, latitude, site_no) AS (
    VALUES
        ('Ecotech I', 77.5500, 28.5300, 10),
        ('Ecotech II', 77.5560, 28.5320, 11),
        ('Ecotech III', 77.5620, 28.5340, 12),
        ('Surajpur Industrial Area', 77.5450, 28.5400, 13)
)
INSERT INTO industrial_waste_records
    (community_id, recorded_at, waste_category, quantity_kg, location, is_synthetic)
SELECT
    c.community_id,
    TIMESTAMPTZ '2026-10-01 10:00:00+05:30',
    'Synthetic demo material (not a hazardous-waste claim)',
    8.00 + d.site_no,
    ST_SetSRID(ST_MakePoint(d.longitude, d.latitude), 4326),
    TRUE
FROM demo_industrial_sites d
JOIN communities c ON c.name = d.name
WHERE NOT EXISTS (
    SELECT 1
    FROM industrial_waste_records existing
    WHERE existing.community_id = c.community_id
      AND existing.recorded_at = TIMESTAMPTZ '2026-10-01 10:00:00+05:30'
      AND existing.waste_category = 'Synthetic demo material (not a hazardous-waste claim)'
      AND existing.is_synthetic = TRUE
);

-- One explicitly synthetic e-waste example per industrial unit.
WITH demo_ewaste_sites (name, longitude, latitude, site_no) AS (
    VALUES
        ('Ecotech I', 77.5500, 28.5300, 10),
        ('Ecotech II', 77.5560, 28.5320, 11),
        ('Ecotech III', 77.5620, 28.5340, 12),
        ('Surajpur Industrial Area', 77.5450, 28.5400, 13)
)
INSERT INTO ewaste_records
    (community_id, recorded_at, item_category, quantity_kg, location, is_synthetic)
SELECT
    c.community_id,
    TIMESTAMPTZ '2026-10-01 11:00:00+05:30',
    'Synthetic demo electronics',
    1.00 + (d.site_no / 10.0),
    ST_SetSRID(ST_MakePoint(d.longitude, d.latitude), 4326),
    TRUE
FROM demo_ewaste_sites d
JOIN communities c ON c.name = d.name
WHERE NOT EXISTS (
    SELECT 1
    FROM ewaste_records existing
    WHERE existing.community_id = c.community_id
      AND existing.recorded_at = TIMESTAMPTZ '2026-10-01 11:00:00+05:30'
      AND existing.item_category = 'Synthetic demo electronics'
      AND existing.is_synthetic = TRUE
);

-- Example alerts for interface development only; these are not model outputs.
INSERT INTO alerts
    (community_id, alert_type, severity, detected_at, description, status)
SELECT c.community_id, d.alert_type, d.severity,
       TIMESTAMPTZ '2026-10-01 12:00:00+05:30', d.description, 'open'
FROM (VALUES
    ('Alpha I', 'overflow', 'medium', '[SYNTHETIC DEMO] Example overflow alert; not a live detection.'),
    ('Ecotech I', 'anomaly', 'low', '[SYNTHETIC DEMO] Example anomaly alert; not a model output.')
) AS d(name, alert_type, severity, description)
JOIN communities c ON c.name = d.name
WHERE NOT EXISTS (
    SELECT 1
    FROM alerts existing
    WHERE existing.community_id = c.community_id
      AND existing.alert_type = d.alert_type
      AND existing.detected_at = TIMESTAMPTZ '2026-10-01 12:00:00+05:30'
      AND existing.description = d.description
);

COMMIT;
