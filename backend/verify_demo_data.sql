-- Read-only checks for waste_analytics demo records.
-- Run with psql -f; every query is inside a read-only transaction.

BEGIN READ ONLY;

SELECT current_database() AS database_name, current_user AS connected_role;

SELECT extname AS extension_name, extversion AS extension_version,
       PostGIS_Full_Version() AS postgis_details
FROM pg_extension
WHERE extname = 'postgis';

SELECT COUNT(*) AS community_count
FROM communities;

SELECT stream, COUNT(*) AS record_count,
       COUNT(*) FILTER (WHERE is_synthetic) AS synthetic_record_count,
       COUNT(DISTINCT community_id) AS community_count
FROM waste_records
GROUP BY stream
ORDER BY stream;

SELECT 'industrial_waste_records' AS table_name,
       COUNT(*) AS record_count,
       COUNT(*) FILTER (WHERE is_synthetic) AS synthetic_record_count,
       COUNT(DISTINCT community_id) AS community_count
FROM industrial_waste_records
UNION ALL
SELECT 'ewaste_records', COUNT(*),
       COUNT(*) FILTER (WHERE is_synthetic),
       COUNT(DISTINCT community_id)
FROM ewaste_records;

SELECT COUNT(*) AS alert_count,
       COUNT(*) FILTER (WHERE description LIKE '[SYNTHETIC DEMO]%')
           AS clearly_labeled_demo_alert_count
FROM alerts;

SELECT 'waste_records' AS table_name,
       ST_GeometryType(location) AS geometry_type,
       ST_SRID(location) AS srid,
       COUNT(*) AS point_count
FROM waste_records
GROUP BY ST_GeometryType(location), ST_SRID(location)
UNION ALL
SELECT 'industrial_waste_records', ST_GeometryType(location), ST_SRID(location), COUNT(*)
FROM industrial_waste_records
GROUP BY ST_GeometryType(location), ST_SRID(location)
UNION ALL
SELECT 'ewaste_records', ST_GeometryType(location), ST_SRID(location), COUNT(*)
FROM ewaste_records
GROUP BY ST_GeometryType(location), ST_SRID(location)
ORDER BY table_name;

-- Demonstration hotspot clustering over synthetic points only.
-- Transform EPSG:4326 coordinates to local UTM meters before using a 500 m distance.
WITH demo_points AS (
    SELECT community_id, location
    FROM waste_records
    WHERE is_synthetic = TRUE
    UNION ALL
    SELECT community_id, location
    FROM industrial_waste_records
    WHERE is_synthetic = TRUE
    UNION ALL
    SELECT community_id, location
    FROM ewaste_records
    WHERE is_synthetic = TRUE
), clustered_points AS (
    SELECT community_id,
           ST_ClusterDBSCAN(
               ST_Transform(location, 32643),
               eps := 500,
               minpoints := 3
           ) OVER () AS cluster_id
    FROM demo_points
)
SELECT CASE WHEN cluster_id IS NULL THEN 'noise' ELSE cluster_id::TEXT END AS cluster,
       COUNT(*) AS point_count,
       COUNT(DISTINCT community_id) AS community_count
FROM clustered_points
GROUP BY cluster_id
ORDER BY cluster_id NULLS LAST;

ROLLBACK;
