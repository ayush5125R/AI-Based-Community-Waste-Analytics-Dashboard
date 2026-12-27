import getpass
import os

import psycopg
from flask import Flask, jsonify
from psycopg.rows import dict_row
from analytics import analyze_daily_rows

app = Flask(__name__)


def connect_to_database():
    """Connect using standard PostgreSQL environment variables."""
    return psycopg.connect(
        host=os.getenv("PGHOST", "localhost"),
        port=os.getenv("PGPORT", "5432"),
        dbname=os.getenv("PGDATABASE", "waste_analytics"),
        user=os.getenv("PGUSER", "postgres"),
        password=os.getenv("PGPASSWORD") or None,
        connect_timeout=3,
        row_factory=dict_row,
    )


@app.get("/api/summary")
def get_summary():
    """Return read-only summaries for the React frontend."""
    try:
        with connect_to_database() as connection:
            connection.execute("SET TRANSACTION READ ONLY")

            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT community_id, name, area_type
                    FROM communities
                    ORDER BY name
                    """
                )
                communities = cursor.fetchall()

                cursor.execute(
                    """
                    SELECT stream,
                           COUNT(*)::INTEGER AS record_count,
                           COALESCE(SUM(quantity_kg), 0)::DOUBLE PRECISION AS total_kg,
                           COUNT(*) FILTER (WHERE is_synthetic)::INTEGER
                               AS synthetic_record_count
                    FROM waste_records
                    GROUP BY stream
                    ORDER BY stream
                    """
                )
                waste_by_stream = cursor.fetchall()

                cursor.execute(
                    """
                    SELECT c.community_id,
                           c.name,
                           c.area_type,
                           COUNT(w.waste_record_id)::INTEGER AS record_count,
                           COUNT(w.waste_record_id) FILTER (WHERE w.is_synthetic)::INTEGER
                               AS synthetic_record_count,
                           COALESCE(SUM(w.quantity_kg) FILTER (WHERE w.stream = 'wet'), 0)::DOUBLE PRECISION AS wet_kg,
                           COUNT(w.waste_record_id) FILTER (WHERE w.stream = 'wet')::INTEGER AS wet_record_count,
                           COALESCE(SUM(w.quantity_kg) FILTER (WHERE w.stream = 'dry'), 0)::DOUBLE PRECISION AS dry_kg,
                           COUNT(w.waste_record_id) FILTER (WHERE w.stream = 'dry')::INTEGER AS dry_record_count,
                           COALESCE(SUM(w.quantity_kg) FILTER (WHERE w.stream = 'sanitary'), 0)::DOUBLE PRECISION AS sanitary_kg,
                           COUNT(w.waste_record_id) FILTER (WHERE w.stream = 'sanitary')::INTEGER AS sanitary_record_count,
                           COALESCE(SUM(w.quantity_kg) FILTER (WHERE w.stream = 'special-care'), 0)::DOUBLE PRECISION AS special_care_kg,
                           COUNT(w.waste_record_id) FILTER (WHERE w.stream = 'special-care')::INTEGER AS special_care_record_count
                    FROM communities c
                    LEFT JOIN waste_records w ON w.community_id = c.community_id
                    GROUP BY c.community_id, c.name, c.area_type
                    ORDER BY c.name
                    """
                )
                community_waste = cursor.fetchall()

                cursor.execute(
                    """
                    SELECT COUNT(*)::INTEGER AS record_count,
                           COALESCE(SUM(quantity_kg), 0)::DOUBLE PRECISION AS total_kg,
                           COUNT(*) FILTER (WHERE is_synthetic)::INTEGER
                               AS synthetic_record_count
                    FROM industrial_waste_records
                    """
                )
                industrial_waste = cursor.fetchone()

                cursor.execute(
                    """
                    SELECT COUNT(*)::INTEGER AS record_count,
                           COALESCE(SUM(quantity_kg), 0)::DOUBLE PRECISION AS total_kg,
                           COUNT(*) FILTER (WHERE is_synthetic)::INTEGER
                               AS synthetic_record_count
                    FROM ewaste_records
                    """
                )
                ewaste = cursor.fetchone()

                cursor.execute(
                    """
                    SELECT alert_type, status, COUNT(*)::INTEGER AS alert_count
                    FROM alerts
                    GROUP BY alert_type, status
                    ORDER BY alert_type, status
                    """
                )
                alerts = cursor.fetchall()

        return jsonify(
            {
                "communities": communities,
                "waste_by_stream": waste_by_stream,
                "community_waste": community_waste,
                "industrial_waste": industrial_waste,
                "ewaste": ewaste,
                "alerts": alerts,
            }
        )
    except psycopg.Error as error:
        app.logger.warning("PostgreSQL request failed: %s", error)
        return (
            jsonify({"error": "Database unavailable. Check PostgreSQL and the Flask terminal."}),
            503,
        )


@app.get("/api/analytics")
def get_analytics():
    """Run Phase-I time-series and spatial summaries on stored sample records."""
    try:
        with connect_to_database() as connection:
            connection.execute("SET TRANSACTION READ ONLY")
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT DATE(recorded_at AT TIME ZONE 'Asia/Kolkata') AS day,
                           stream,
                           SUM(quantity_kg)::DOUBLE PRECISION AS total_kg
                    FROM waste_records
                    WHERE is_synthetic = TRUE
                    GROUP BY day, stream
                    ORDER BY day, stream
                    """
                )
                daily_rows = cursor.fetchall()
                cursor.execute(
                    """
                    WITH clustered AS (
                        SELECT ST_ClusterDBSCAN(location, eps := 0.008, minpoints := 4)
                                   OVER () AS cluster_id,
                               community_id, quantity_kg, location
                        FROM waste_records
                        WHERE is_synthetic = TRUE
                    )
                    SELECT cluster_id,
                           COUNT(*)::INTEGER AS record_count,
                           COUNT(DISTINCT community_id)::INTEGER AS community_count,
                           ROUND(SUM(quantity_kg), 2)::DOUBLE PRECISION AS total_kg,
                           ROUND(ST_X(ST_Centroid(ST_Collect(location)))::numeric, 5)
                               AS longitude,
                           ROUND(ST_Y(ST_Centroid(ST_Collect(location)))::numeric, 5)
                               AS latitude
                    FROM clustered
                    WHERE cluster_id IS NOT NULL
                    GROUP BY cluster_id
                    ORDER BY COUNT(*) DESC
                    """
                )
                hotspots = cursor.fetchall()

        analysis = analyze_daily_rows(daily_rows)
        return jsonify(
            {
                **analysis,
                "hotspot_method": "PostGIS ST_ClusterDBSCAN (eps 0.008 degrees, minpoints 4)",
                "hotspot_notice": "Clusters use schematic synthetic coordinates, not official hotspot locations.",
                "hotspots": hotspots,
            }
        )
    except psycopg.Error as error:
        app.logger.warning("PostgreSQL analytics request failed: %s", error)
        return (
            jsonify(
                {"error": "Analytics unavailable. Check PostgreSQL and the server terminal."}
            ),
            503,
        )
if __name__ == "__main__":
    os.environ["PGPASSWORD"] = getpass.getpass(
        "PostgreSQL password for waste_analytics (input hidden): "
    )
    app.run(host="127.0.0.1", port=5000, debug=False)

