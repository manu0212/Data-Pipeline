"""
Strata — FastAPI bridge
Wraps the existing pipeline modules (ingestion, curation, Snowflake, agents)
in a JSON API that the frontend can call.
"""
import os
import shutil
import tempfile
import traceback
from datetime import datetime
from typing import Optional, List

from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Strata Pipeline API", version="1.0.0")

# ---------------------------------------------------------------------------
# CORS — allow the frontend dev server / deployed origin to call this API
# ---------------------------------------------------------------------------
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Lazy backend imports. Snowflake / OpenAI env vars are validated at import
# time by app.snowflake_utils, so we defer importing until the first request
# and surface a clean error instead of crashing the whole server on boot.
# ---------------------------------------------------------------------------
_backend = {}
_backend_error: Optional[str] = None


def get_backend():
    global _backend, _backend_error
    if _backend:
        return _backend
    if _backend_error:
        raise HTTPException(status_code=503, detail=_backend_error)
    try:
        import app.snowflake_utils as snowflake_utils
        import app.agent_ingest as agent_ingest
        import app.curated_agent as curated_agent
        import app.openai_agent as openai_agent
        import app.audit as audit_mod
        _backend = {
            "snowflake_utils": snowflake_utils,
            "agent_ingest": agent_ingest,
            "curated_agent": curated_agent,
            "openai_agent": openai_agent,
            "audit": audit_mod,
        }
        return _backend
    except Exception as e:
        _backend_error = f"Backend not configured: {e}"
        raise HTTPException(status_code=503, detail=_backend_error)


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class CurateRequest(BaseModel):
    raw_table: str
    use_agent: bool = True


class QueryRequest(BaseModel):
    question: str
    tables: Optional[List[str]] = None


# ---------------------------------------------------------------------------
# Health / status
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health():
    try:
        b = get_backend()
        b["snowflake_utils"].execute("SELECT 1")
        return {
            "status": "online",
            "database_connected": True,
            "timestamp": datetime.utcnow().isoformat(),
        }
    except HTTPException as e:
        return {
            "status": "offline",
            "database_connected": False,
            "detail": e.detail,
            "timestamp": datetime.utcnow().isoformat(),
        }
    except Exception as e:
        return {
            "status": "degraded",
            "database_connected": False,
            "detail": str(e),
            "timestamp": datetime.utcnow().isoformat(),
        }


# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------
@app.get("/api/tables")
def list_tables(schema: str = Query("CURATED")):
    b = get_backend()
    try:
        df = b["snowflake_utils"].query_df(f"""
            SELECT TABLE_NAME, ROW_COUNT, BYTES, CREATED
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = '{schema.upper()}' AND TABLE_TYPE = 'BASE TABLE'
            ORDER BY CREATED DESC
        """)
        return {"schema": schema.upper(), "tables": df.to_dict("records")}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/tables/{table_name}/schema")
def table_schema(table_name: str, schema: str = Query("CURATED")):
    b = get_backend()
    text = b["openai_agent"].get_table_schema(table_name, schema)
    return {"table": table_name, "schema": schema, "description": text}


@app.get("/api/tables/{table_name}/sample")
def table_sample(table_name: str, schema: str = Query("CURATED"), limit: int = Query(10, le=100)):
    b = get_backend()
    try:
        df = b["snowflake_utils"].query_df(
            f"SELECT * FROM {schema.upper()}.{table_name.upper()} LIMIT {limit}"
        )
        return {"table": table_name, "columns": df.columns.tolist(), "rows": df.to_dict("records")}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Ingestion
# ---------------------------------------------------------------------------
@app.post("/api/ingest")
async def ingest(file: UploadFile = File(...), use_agent: bool = Query(True)):
    b = get_backend()
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported")

    tmp_dir = tempfile.mkdtemp()
    tmp_path = os.path.join(tmp_dir, file.filename)
    try:
        with open(tmp_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        result = b["agent_ingest"].ingest_csv(tmp_path, use_agent=use_agent)
        return {"message": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"{e}\n{traceback.format_exc(limit=2)}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


# ---------------------------------------------------------------------------
# Curation (RAW -> CURATED)
# ---------------------------------------------------------------------------
@app.post("/api/curate")
def curate(req: CurateRequest):
    b = get_backend()
    try:
        curated_table, rejected_table, summary_df, stats = b["curated_agent"].load_raw_to_curated(
            req.raw_table, use_agent=req.use_agent
        )
        return {
            "curated_table": curated_table,
            "rejected_table": rejected_table,
            "summary": summary_df.to_dict("records") if not summary_df.empty else [],
            "stats": {
                "csv_shape": stats.get("csv_shape"),
                "curated_shape": stats.get("curated_shape"),
                "rejected_count": stats.get("rejected_count"),
                "agent_recommendations": stats.get("agent_recommendations"),
            },
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"{e}")


# ---------------------------------------------------------------------------
# AI Analytics — natural language question over CURATED data
# ---------------------------------------------------------------------------
@app.post("/api/query")
def ask_question(req: QueryRequest):
    b = get_backend()
    try:
        result = b["openai_agent"].query_data_agent(req.question, req.tables)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Audit / activity feed
# ---------------------------------------------------------------------------
@app.get("/api/audit")
def audit_log(limit: int = Query(20, le=200)):
    b = get_backend()
    try:
        df = b["snowflake_utils"].query_df(f"""
            SELECT FILE_NAME, TARGET_TABLE, LOAD_TIME, ROWS_LOADED, STATUS, ERROR_MESSAGE
            FROM LOAD_AUDIT
            ORDER BY LOAD_TIME DESC
            LIMIT {limit}
        """)
        return {"records": df.to_dict("records")}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Dashboard metrics — aggregated numbers for the top cards + chart
# ---------------------------------------------------------------------------
@app.get("/api/metrics")
def metrics():
    b = get_backend()
    sf = b["snowflake_utils"]
    try:
        raw_count = sf.execute("""
            SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'RAW' AND TABLE_TYPE = 'BASE TABLE'
        """)[0][0]
        curated_count = sf.execute("""
            SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = 'CURATED' AND TABLE_TYPE = 'BASE TABLE'
        """)[0][0]
        audit_stats = sf.execute("""
            SELECT
                COUNT(*) AS total_loads,
                SUM(CASE WHEN STATUS = 'SUCCESS' THEN 1 ELSE 0 END) AS success_loads,
                SUM(ROWS_LOADED) AS total_rows
            FROM LOAD_AUDIT
        """)
        total_loads, success_loads, total_rows = (audit_stats[0] if audit_stats else (0, 0, 0))
        total_loads = total_loads or 0
        success_loads = success_loads or 0
        total_rows = total_rows or 0
        health_pct = round((success_loads / total_loads) * 100, 1) if total_loads else 100.0

        return {
            "data_sources": raw_count,
            "processed_datasets": curated_count,
            "total_rows_processed": total_rows,
            "pipeline_health_pct": health_pct,
            "total_loads": total_loads,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Pipeline monitor — lightweight (fast) + agentic (LLM, slower) variants
# ---------------------------------------------------------------------------
@app.get("/api/monitor/quick")
def monitor_quick():
    b = get_backend()
    try:
        from app.langchain_utils import get_monitoring_agent
        agent = get_monitoring_agent()
        return {
            "health": agent._health_check_wrapper(),
            "quality_trends": agent._quality_trends_wrapper(),
            "anomalies": agent._anomalies_wrapper(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/monitor/full")
def monitor_full():
    b = get_backend()
    try:
        from app.langchain_utils import get_monitoring_agent
        agent = get_monitoring_agent()
        return agent.monitor_pipeline()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/")
def root():
    return {"service": "Strata Pipeline API", "docs": "/docs"}
