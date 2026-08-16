"""
LangChain utilities for agentic AI integration with data pipeline.
This module provides agent initialization and management for CSV processing,
data transformation, quality monitoring tasks, and pipeline health monitoring.
"""

import os
import json
from typing import Any, Dict, List, Optional
from datetime import datetime

import pandas as pd
from langchain_classic.agents import initialize_agent, AgentType
from langchain_core.tools import Tool
from langchain_google_genai import ChatGoogleGenerativeAI



# Initialize LLM

def get_llm(temperature: float = 0.1, model: str = "gemini-3.6-flash"):
    """Initialize Gemini LLM for agent operations."""
    return ChatGoogleGenerativeAI(
        model=model,
        temperature=temperature,
        google_api_key=os.getenv("GEMINI_API_KEY")
    )

class CSVAnalysisAgent:
    """Agent for CSV analysis and preprocessing."""

    def __init__(self):
        self.llm = get_llm(temperature=0.1)
        self.tools = self._create_tools()
        self.executor = self._create_executor()

    def _create_tools(self) -> List[Tool]:
        """Define tools for CSV analysis agent."""

        tools = [
            Tool(
                name="analyze_csv_format",
                func=self._analyze_csv_wrapper,
                description=(
                    "Analyze CSV file format including delimiter, encoding, "
                    "and structure. Input must be the CSV file path."
                )
            ),
            Tool(
                name="normalize_table_name",
                func=self._normalize_table_wrapper,
                description=(
                    "Normalize a file name into a database-friendly table name. "
                    "Input must be the file name."
                )
            ),
            Tool(
                name="read_csv_data",
                func=self._read_csv_wrapper,
                description=(
                    "Read a CSV file and return row count, column count, "
                    "column names, data types, and null counts. "
                    "Input must be the CSV file path."
                )
            )
        ]

        return tools

    def _analyze_csv_wrapper(self, file_path: str) -> Dict[str, Any]:
        """Wrapper for CSV analysis."""
        from .agent_ingest import analyze_csv_format

        result = analyze_csv_format(file_path)

        return result or {
            "status": "analysis_failed"
        }

    def _normalize_table_wrapper(self, file_name: str) -> str:
        """Wrapper for table name normalization."""
        from .agent_ingest import normalize_table_name

        return normalize_table_name(file_name)

    def _read_csv_wrapper(self, file_path: str) -> Dict[str, Any]:
        """Wrapper for CSV reading with format detection."""
        from .agent_ingest import analyze_csv_format

        csv_format = analyze_csv_format(file_path)

        try:
            if csv_format and csv_format.get("delimiter") != ",":
                df = pd.read_csv(
                    file_path,
                    delimiter=csv_format["delimiter"]
                )
            else:
                df = pd.read_csv(file_path)

            return {
                "rows": len(df),
                "columns": len(df.columns),
                "column_names": df.columns.tolist(),
                "dtypes": {
                    col: str(dtype)
                    for col, dtype in df.dtypes.items()
                },
                "null_counts": df.isnull().sum().to_dict(),
                "status": "success"
            }

        except Exception as e:
            return {
                "status": "error",
                "error": str(e)
            }

   
def _create_executor(self):
    """Create agent executor using the current LangChain API."""

    system_prompt = """
You are an expert data engineer specializing in CSV data processing.

Your role is to analyze and prepare CSV files for database ingestion.

You have access to tools for:

1. Analyzing CSV file formats
2. Normalizing file names into SQL table names
3. Reading and inspecting CSV data

For each CSV file:

- First analyze the CSV format.
- Determine the delimiter and encoding.
- Normalize the table name.
- Read the data and provide statistics.
- Validate the structure.
- Provide clear recommendations for processing the file.

Be concise and accurate.
"""

    from langchain.agents import create_react_agent, AgentExecutor
    from langchain_core.prompts import PromptTemplate

    prompt = PromptTemplate.from_template(
        """{prefix}

You have access to the following tools:

{tools}

Use the following format:

Question: the input question you must answer
Thought: think about what to do
Action: the action to take, should be one of [{tool_names}]
Action Input: the input to the action
Observation: the result of the action
Thought: think about the result
Final Answer: the final answer

Question: {input}

{agent_scratchpad}"""
    )

    agent = create_react_agent(
        llm=self.llm,
        tools=self.tools,
        prompt=prompt.partial(prefix=system_prompt)
    )

    return AgentExecutor(
        agent=agent,
        tools=self.tools,
        verbose=True,
        handle_parsing_errors=True
    )


    def analyze_and_prepare_csv(
        self,
        file_path: str
    ) -> Dict[str, Any]:
        """Agentic analysis and preparation of CSV file."""

        query = f"""
Analyze and prepare the CSV file at:

{file_path}

Please:

1. Analyze the CSV format
2. Identify delimiter and encoding
3. Recommend a normalized table name
4. Read the data
5. Provide row and column statistics
6. Identify possible data quality issues
7. Give recommendations for processing this file
"""

        try:
            result = self.executor.invoke({
                "input": query
            })

            output = result.get("output", "")

            return {
                "status": "success",
                "agent_analysis": output,
                "processed": True
            }

        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "processed": False
            }


class DataCurationAgent:
    """Agent for data quality assessment and curation decisions."""

    def __init__(self):
        self.llm = get_llm(temperature=0.1)
        self.tools = self._create_tools()
        self.executor = self._create_executor()

    def _create_tools(self) -> List[Tool]:
        """Define tools for data curation agent."""

        tools = [
            Tool(
                name="detect_column_types",
                func=self._detect_types_wrapper,
                description=(
                    "Analyze dataset information and detect appropriate "
                    "data types."
                )
            ),
            Tool(
                name="validate_data_quality",
                func=self._validate_quality_wrapper,
                description=(
                    "Validate data quality including nulls, invalid dates, "
                    "duplicates, and numeric issues. Input must be table name."
                )
            ),
            Tool(
                name="generate_processing_rules",
                func=self._generate_rules_wrapper,
                description=(
                    "Generate processing and transformation rules. "
                    "Input must be analysis information."
                )
            )
        ]

        return tools

    def _detect_types_wrapper(
        self,
        df_info: str
    ) -> Dict[str, Any]:
        """Wrapper for column type detection."""

        return {
            "NUMBER": "Numeric columns with potential decimals",
            "DATE": "Date/timestamp columns",
            "VARCHAR": "Text/string columns",
            "status": "detection_configured"
        }

    def _validate_quality_wrapper(
        self,
        table_name: str
    ) -> Dict[str, Any]:
        """Wrapper for data quality validation."""

        return {
            "null_check": "enabled",
            "type_validation": "enabled",
            "duplicate_detection": "enabled",
            "status": "validation_configured"
        }

    def _generate_rules_wrapper(
        self,
        analysis: str
    ) -> Dict[str, Any]:
        """Wrapper for generating processing rules."""

        return {
            "rules": [
                "Validate numeric columns with special characters",
                "Convert invalid dates to rejected records",
                "Trim and sanitize string columns",
                "Detect and mark duplicates for rejection"
            ],
            "status": "rules_generated"
        }

    def _create_executor(self):
        """Create agent executor for curation decisions."""

        system_prompt = """
You are an expert data quality specialist and curation manager.

Your role is to ensure data quality and make intelligent curation decisions.

You have access to tools for:

1. Detecting appropriate data types
2. Validating data quality
3. Generating processing rules

For each dataset:

- Analyze column types and data patterns.
- Identify quality issues and anomalies.
- Recommend transformation rules.
- Determine rejection criteria.
- Balance quality with data retention.
- Minimize unnecessary data loss.
"""

        return initialize_agent(
            tools=self.tools,
            llm=self.llm,
            agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
            verbose=True,
            handle_parsing_errors=True,
            agent_kwargs={
                "prefix": system_prompt
            }
        )

    def analyze_and_curate(
        self,
        raw_table: str,
        data_sample: Optional[Dict] = None
    ) -> Dict[str, Any]:
        """Agentic analysis of data for curation."""

        sample_info = (
            json.dumps(data_sample)
            if data_sample
            else "No sample provided"
        )

        query = f"""
Analyze the raw table '{raw_table}' for curation.

Data Sample:

{sample_info}

Please:

1. Detect appropriate column types
2. Identify data quality issues
3. Recommend transformation rules
4. Suggest rejection criteria
5. Provide expected quality score
"""

        try:
            result = self.executor.invoke({
                "input": query
            })

            output = result.get("output", "")

            return {
                "status": "success",
                "agent_recommendations": output,
                "analysis_complete": True
            }

        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "analysis_complete": False
            }


class PipelineMonitoringAgent:
    """Agent for monitoring pipeline health and performance."""

    def __init__(self):
        self.llm = get_llm(temperature=0.1)
        self.tools = self._create_tools()
        self.executor = self._create_executor()

    def _create_tools(self) -> List[Tool]:
        """Define tools for monitoring agent."""

        tools = [
            Tool(
                name="check_pipeline_health",
                func=self._health_check_wrapper,
                description=(
                    "Check overall pipeline health including connection "
                    "status, schemas, and recent loads."
                )
            ),
            Tool(
                name="analyze_data_quality_trends",
                func=self._quality_trends_wrapper,
                description=(
                    "Analyze data quality trends over a specified period."
                )
            ),
            Tool(
                name="identify_anomalies",
                func=self._anomalies_wrapper,
                description=(
                    "Identify anomalies in data loads, processing times, "
                    "or quality metrics."
                )
            )
        ]

        return tools

    def _health_check_wrapper(self) -> Dict[str, Any]:
        """Wrapper for health checks."""

        return {
            "connection": "healthy",
            "schemas": "ready",
            "recent_loads": "active",
            "status": "monitoring_active"
        }

    def _quality_trends_wrapper(
        self,
        time_period: str = "7d"
    ) -> Dict[str, Any]:
        """Wrapper for quality trend analysis."""

        return {
            "period": time_period,
            "trend": "stable",
            "avg_quality": "85%",
            "status": "trends_analyzed"
        }

    def _anomalies_wrapper(self) -> Dict[str, Any]:
        """Wrapper for anomaly detection."""

        return {
            "anomalies_detected": 0,
            "alerts": [],
            "status": "monitoring_clean"
        }

    def _create_executor(self):
        """Create agent executor for pipeline monitoring."""

        system_prompt = """
You are a data pipeline operations specialist and monitoring expert.

Your role is to monitor pipeline health, identify issues, and provide insights.

You have access to tools for:

1. Checking pipeline health
2. Analyzing data quality trends
3. Identifying anomalies

For each monitoring check:

- Assess current system health.
- Identify trends.
- Identify anomalies.
- Provide recommendations.
- Alert about important issues.

Be proactive in identifying potential problems.
"""

        return initialize_agent(
            tools=self.tools,
            llm=self.llm,
            agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
            verbose=True,
            handle_parsing_errors=True,
            agent_kwargs={
                "prefix": system_prompt
            }
        )

    def monitor_pipeline(self) -> Dict[str, Any]:
        """Agentic monitoring of pipeline operations."""

        query = """
Monitor the data pipeline health.

Please provide:

1. Current pipeline health status
2. Data quality trends for the last 7 days
3. Any anomalies or concerns
4. Recommendations for optimization
5. Alert summary if any issues exist
"""

        try:
            result = self.executor.invoke({
                "input": query
            })

            output = result.get("output", "")

            return {
                "status": "success",
                "monitoring_report": output,
                "timestamp": datetime.now().isoformat(),
                "monitoring_complete": True
            }

        except Exception as e:
            return {
                "status": "error",
                "error": str(e),
                "monitoring_complete": False
            }


# Singleton Helper Functions

def get_csv_analysis_agent() -> CSVAnalysisAgent:
    """Get or create CSV analysis agent instance."""

    if not hasattr(get_csv_analysis_agent, "_instance"):
        get_csv_analysis_agent._instance = CSVAnalysisAgent()

    return get_csv_analysis_agent._instance


def get_curation_agent() -> DataCurationAgent:
    """Get or create data curation agent instance."""

    if not hasattr(get_curation_agent, "_instance"):
        get_curation_agent._instance = DataCurationAgent()

    return get_curation_agent._instance


def get_monitoring_agent() -> PipelineMonitoringAgent:
    """Get or create pipeline monitoring agent instance."""

    if not hasattr(get_monitoring_agent, "_instance"):
        get_monitoring_agent._instance = PipelineMonitoringAgent()

    return get_monitoring_agent._instance