-- Repeatable 120-day synthetic history for classroom demonstrations only.
-- This does not represent measured municipal collection or official coordinates.
-- Run after schema.sql, seed_communities.sql, and seed_demo_records.sql.
-- Existing rows are preserved; only missing community/date/stream rows are added.

BEGIN;

WITH days AS (
    SELECT generate_series(
        DATE '2026-07-04', DATE '2026-10-31', INTERVAL '1 day'
    )::date AS sample_day
), streams(stream, base_kg, site_factor) AS (
    VALUES
        ('wet', 28.0::numeric, 1.00::numeric),
        ('dry', 16.0::numeric, 0.55::numeric),
        ('sanitary', 8.0::numeric, 0.24::numeric),
        ('special-care', 5.0::numeric, 0.18::numeric)
), locations AS (
    SELECT DISTINCT ON (community_id)
           community_id, location
    FROM waste_records
    WHERE is_synthetic = TRUE
    ORDER BY community_id, recorded_at
), generated AS (
    SELECT c.community_id,
           d.sample_day,
           s.stream,
           GREATEST(
               0.5,
               s.base_kg
               + (c.community_id % 7) * s.site_factor
               + s.base_kg * 0.18 * SIN(EXTRACT(DOY FROM d.sample_day) * 2 * PI() / 14)
               + s.base_kg * 0.08 * COS(EXTRACT(DOW FROM d.sample_day) * 2 * PI() / 7)
               + CASE
                   WHEN d.sample_day = DATE '2026-09-12' AND c.community_id = 1
                     THEN s.base_kg * 2.2
                   ELSE 0
                 END
           )::numeric(12, 2) AS quantity_kg,
           l.location
    FROM communities c
    CROSS JOIN days d
    CROSS JOIN streams s
    JOIN locations l ON l.community_id = c.community_id
)
INSERT INTO waste_records
    (community_id, recorded_at, stream, quantity_kg, location, is_synthetic)
SELECT community_id,
       (sample_day::timestamp + TIME '09:00:00') AT TIME ZONE 'Asia/Kolkata',
       stream,
       quantity_kg,
       location,
       TRUE
FROM generated g
WHERE NOT EXISTS (
    SELECT 1
    FROM waste_records existing
    WHERE existing.community_id = g.community_id
      AND existing.stream = g.stream
      AND existing.recorded_at =
          ((g.sample_day::timestamp + TIME '09:00:00') AT TIME ZONE 'Asia/Kolkata')
      AND existing.is_synthetic = TRUE
);

COMMIT;
