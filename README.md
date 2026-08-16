# Strata — FlowMind AI-Powered Data Analytics Pipeline

An end-to-end AI-powered data analytics pipeline that ingests raw data, processes and curates it using Snowflake, and enables users to ask natural-language questions through an interactive FlowMind dashboard.

The project combines a **Next.js frontend**, **FastAPI backend**, **Snowflake data warehouse**, and **AI agents** to create a complete data pipeline from ingestion to analytics.

---

## 🚀 Project Overview

Strata is the backend data pipeline and API layer, while **FlowMind** is the frontend analytics workspace.

The system follows this flow:

**CSV Data → Ingestion → RAW Layer → Processing & Curation → CURATED Layer → AI Analytics → Monitoring**

Users can upload datasets, transform raw data into trusted datasets, ask business questions in natural language, and monitor pipeline health from a single dashboard.

### Example Questions

Users can ask questions such as:

* What are the top 5 customers by revenue?
* Which products generated the highest sales?
* Which month had the highest sales?
* What are the biggest changes in the dataset?
* What is the total sales amount?

The AI analytics layer converts natural-language questions into analytical queries and returns results in an analyst-friendly format.

---

## 🏗️ Architecture

The overall architecture is designed as an end-to-end data pipeline.

![Strata / FlowMind Architecture](./docs/architecture.png)

### Architecture Flow

```text
                    ┌─────────────────────┐
                    │       User          │
                    │   FlowMind UI       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Next.js Frontend │
                    │ Dashboard & Analytics│
                    └──────────┬──────────┘
                               │ REST API
                               ▼
                    ┌─────────────────────┐
                    │   FastAPI Backend   │
                    │    API Bridge       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
       ┌────────────┐   ┌────────────┐   ┌────────────┐
       │ Ingestion  │   │  Curation  │   │ AI Analyst │
       │   Agent    │   │   Agent    │   │    Agent   │
       └─────┬──────┘   └─────┬──────┘   └─────┬──────┘
             │                │                │
             └────────────────┼────────────────┘
                              ▼
                    ┌─────────────────────┐
                    │      Snowflake      │
                    │                     │
                    │ RAW → CURATED       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │ Monitoring & Audit  │
                    └─────────────────────┘
```

---

# 🖥️ Frontend

The FlowMind frontend provides a modern dashboard for managing the complete data pipeline.

## Dashboard

The overview dashboard provides a high-level view of the pipeline, including data sources, curated datasets, processed rows, pipeline health, and the overall pipeline flow.

![FlowMind Dashboard](./docs/frontend-overview.png)

## Data Ingestion

Users can upload CSV datasets through the ingestion interface.

The ingestion workflow includes:

* CSV file upload
* File format validation
* Column type inference
* RAW schema loading
* Audit log registration
* AI-assisted data profiling

![Data Ingestion](./docs/frontend-ingestion.png)

## Data Processing

The processing page allows users to select RAW datasets and run the curation workflow.

The curation process is responsible for:

* Data validation
* Type validation
* Data cleaning
* Quality checks
* Rejected-row handling
* RAW → CURATED transformation

![Data Processing](./docs/frontend-processing.png)

## AI Analytics

The AI Analytics page allows users to interact with their curated data using natural language.

The workflow converts a business question into an analytical query and returns an analyst-ready answer.

![AI Analytics](./docs/frontend-ai-analytics.png)

## Pipeline Monitoring

The monitoring dashboard provides visibility into:

* Warehouse connectivity
* Data quality
* Pipeline confidence
* Anomalies
* Audit history
* Agentic monitoring

![Pipeline Monitoring](./docs/frontend-monitoring.png)

---

# ⚙️ Backend

The backend is built using **FastAPI** and acts as the API bridge between the FlowMind frontend, AI agents, and Snowflake.

## FastAPI API Documentation

The backend provides interactive Swagger/OpenAPI documentation.

![FastAPI API Documentation](docs/backend-api.png)

## API Schemas

The API exposes structured request and response schemas for ingestion, curation, and natural-language queries.

![FastAPI API Schemas](docs/backend-api-schemas.png)

---

# 🔌 API Reference

| Method | Endpoint                          | Description                                |
| ------ | --------------------------------- | ------------------------------------------ |
| GET    | `/api/health`                     | Check backend and Snowflake connectivity   |
| GET    | `/api/tables`                     | List tables from RAW or CURATED schema     |
| GET    | `/api/tables/{table_name}/schema` | Get table columns and data types           |
| GET    | `/api/tables/{table_name}/sample` | Get sample rows                            |
| POST   | `/api/ingest`                     | Upload and ingest a CSV dataset            |
| POST   | `/api/curate`                     | Transform RAW data into CURATED data       |
| POST   | `/api/query`                      | Ask a natural-language analytical question |
| GET    | `/api/audit`                      | View recent ingestion history              |
| GET    | `/api/metrics`                    | Get dashboard pipeline metrics             |
| GET    | `/api/monitor/quick`              | Get a fast pipeline health snapshot        |
| GET    | `/api/monitor/full`               | Run detailed agentic monitoring            |

---

# 🗄️ Data Pipeline

The pipeline uses two main Snowflake schemas.

### RAW

The RAW layer contains the original ingested datasets.

```text
CSV
 ↓
Ingestion Agent
 ↓
Snowflake RAW
```

### CURATED

The CURATED layer contains cleaned and validated datasets ready for analytics.

```text
RAW
 ↓
Curation Agent
 ↓
Validation
 ↓
Quality Checks
 ↓
Snowflake CURATED
```

### Analytics

The AI analytics layer works with curated datasets.

```text
User Question
      ↓
AI Analyst
      ↓
SQL / Analytical Query
      ↓
Snowflake CURATED
      ↓
Result
      ↓
Analyst-ready Answer
```

---

# 🤖 AI Features

The project uses AI agents to assist with different stages of the pipeline.

### AI-Assisted Ingestion

The ingestion agent can inspect uploaded datasets and provide recommendations related to the data.

### AI-Assisted Curation

The curation workflow assists with validating and transforming raw datasets into trusted curated datasets.

### Natural-Language Analytics

Users can ask questions using normal business language instead of manually writing SQL.

### Agentic Monitoring

The monitoring layer can analyze pipeline health, quality signals, anomalies, and audit information.

---

# 🛠️ Tech Stack

## Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Recharts
* Axios

## Backend

* Python
* FastAPI
* Uvicorn
* Snowflake Connector
* AI / Agent Frameworks

## Data Platform

* Snowflake
* RAW schema
* CURATED schema
* Snowflake stage
* Audit tables

## AI

* Gemini / Google AI
* AI-assisted ingestion
* AI-assisted curation
* Natural-language analytics
* Agentic monitoring

---

# 📁 Project Structure

```text
strata-project/
│
├── backend/
│   ├── app/
│   │   ├── agent_ingest.py
│   │   ├── curated_agent.py
│   │   ├── openai_agent.py
│   │   ├── langchain_utils.py
│   │   ├── snowflake_utils.py
│   │   └── ...
│   │
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   └── venv/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/
│   │   └── ...
│   │
│   ├── package.json
│   └── .env.example
│
├── docs/
│   ├── architecture.png
│   ├── frontend-overview.png
│   ├── frontend-ingestion.png
│   ├── frontend-processing.png
│   ├── frontend-ai-analytics.png
│   ├── frontend-monitoring.png
│   ├── backend-api.png
│   └── backend-api-schemas.png
│
├── .gitignore
└── README.md
```

> Do not commit `.env`, passwords, API keys, Snowflake credentials, or other secrets to GitHub.

---

# ❄️ Snowflake Setup

Before starting the backend, create the required Snowflake schemas and stage.

Open a Snowflake worksheet and run:

```sql
CREATE SCHEMA IF NOT EXISTS RAW;

CREATE SCHEMA IF NOT EXISTS CURATED;

CREATE STAGE IF NOT EXISTS CSV_STAGE;
```

The project creates the `LOAD_AUDIT` table automatically during ingestion.

Make sure the Snowflake user has the required permissions to:

* Use the database
* Use the warehouse
* Use RAW schema
* Use CURATED schema
* Create tables
* Create/use stages
* Insert and query data

---

# 🐍 Backend Setup

## 1. Open PowerShell

Navigate to the project:

```powershell
cd "C:\Users\durga manikanta\Downloads\flowmind-strata-redesign\strata-project"
```

## 2. Go to the backend

```powershell
cd backend
```

## 3. Create a virtual environment

If you do not already have one:

```powershell
python -m venv venv
```

## 4. Activate the virtual environment

On Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks the activation script:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

Then:

```powershell
.\venv\Scripts\Activate.ps1
```

You should see:

```text
(venv)
```

in your terminal.

## 5. Install dependencies

```powershell
pip install -r requirements.txt
```

## 6. Create the environment file

Copy:

```text
.env.example
```

to:

```text
.env
```

Then update `.env` with your own credentials.

Example:

```env
# --- Google AI ---
GOOGLE_API_KEY=your_google_api_key_here

# --- Snowflake ---
SNOWFLAKE_ACCOUNT=your_account
SNOWFLAKE_USER=your_username
SNOWFLAKE_PASSWORD=your_password
SNOWFLAKE_DATABASE=STRATA_DB
SNOWFLAKE_WAREHOUSE=STRATA_WH
SNOWFLAKE_SCHEMA=PUBLIC
SNOWFLAKE_STAGE=CSV_STAGE

# --- API ---
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Never upload your real `.env` file to GitHub.**

## 7. Start the backend

From the `backend` directory:

```powershell
uvicorn main:app --reload --port 8000
```

A successful startup should show:

```text
Uvicorn running on http://127.0.0.1:8000
Application startup complete.
```

---

# 🔎 Test the Backend

Open:

```text
http://localhost:8000/docs
```

This opens the FastAPI Swagger interface.

You can also check the health endpoint:

```text
http://localhost:8000/api/health
```

The API should return a successful response when the backend and Snowflake connection are working.

---

# ⚛️ Frontend Setup

Open a **second PowerShell terminal**.

Navigate to the frontend:

```powershell
cd "C:\Users\durga manikanta\Downloads\flowmind-strata-redesign\strata-project\frontend"
```

## 1. Install dependencies

```powershell
npm install
```

## 2. Create the frontend environment file

Copy:

```text
.env.example
```

to:

```text
.env
```

Set the backend URL:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

> Use the environment variable name already defined by your frontend project if your `api` configuration uses a different name.

## 3. Start the frontend

```powershell
npm run dev
```

The frontend should start at:

```text
http://localhost:3000
```

Open that URL in your browser.

---

# ▶️ Running the Complete Project

You need **two terminals**.

### Terminal 1 — Backend

```powershell
cd "C:\Users\durga manikanta\Downloads\flowmind-strata-redesign\strata-project\backend"

.\venv\Scripts\Activate.ps1

uvicorn main:app --reload --port 8000
```

### Terminal 2 — Frontend

```powershell
cd "C:\Users\durga manikanta\Downloads\flowmind-strata-redesign\strata-project\frontend"

npm run dev
```

Then open:

```text
http://localhost:3000
```

---

# 🔄 End-to-End Workflow

Once both applications are running:

### Step 1 — Upload Data

Open the **Ingestion** page and upload a CSV file.

```text
CSV File
   ↓
File Validation
   ↓
AI Profiling
   ↓
RAW Schema
```

### Step 2 — Process Data

Go to **Processing**.

Select the RAW dataset and run curation.

```text
RAW Dataset
   ↓
Validation
   ↓
Cleaning
   ↓
Quality Checks
   ↓
CURATED Dataset
```

### Step 3 — Ask Questions

Open **AI Analytics**.

Ask a business question such as:

```text
What are the top 5 customers by revenue?
```

The system analyzes the curated dataset and returns the result.

### Step 4 — Monitor the Pipeline

Open **Monitoring** to check:

* Connection status
* Quality score
* Anomalies
* Audit records
* Pipeline confidence
* Agentic monitoring

---

# 📊 Example Analytical Result

For example, the system can answer questions such as:

```text
What are the top 5 sales transactions?
```

and return information such as:

```text
1. $9,099.93 — Bill Shonely
2. $5,517.97 — Hunter Lopez
3. $5,455.96 — Andy Reiter
4. $5,399.91 — Daniel Raglin
5. $5,234.96 — Todd Sumrall
```

The actual results depend on the dataset loaded into Snowflake.

---

# 🔐 Security

Sensitive credentials should never be committed to GitHub.

The following files should remain local:

```text
.env
```

The repository should contain only:

```text
.env.example
```

with placeholder values.

Example:

```env
GOOGLE_API_KEY=your_google_api_key_here
SNOWFLAKE_ACCOUNT=...
SNOWFLAKE_USER=...
SNOWFLAKE_PASSWORD=...
```

If a real API key or password is accidentally committed, revoke or rotate the credential immediately and remove the secret from the Git history before pushing the repository again.

---

# 🌐 Deployment

The project can be deployed using separate frontend and backend services.

## Frontend

Possible hosting platforms:

* Vercel
* Netlify

Build command:

```bash
npm run build
```

The frontend environment variable should point to the deployed backend API.

## Backend

Possible hosting platforms:

* Render
* Railway

Example start command:

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

Set the required environment variables in the hosting platform.

For production deployment, update:

```env
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

Do not use development credentials in production.

---

# 📌 Key Features

* 📂 CSV data ingestion
* 🤖 AI-assisted ingestion
* ❄️ Snowflake RAW data layer
* 🧹 Data validation and cleaning
* 🔄 RAW → CURATED transformation
* 🗃️ Curated analytical datasets
* 💬 Natural-language data queries
* 🧠 AI-powered analytics
* 📊 Pipeline metrics
* 🔍 Data quality monitoring
* 🚨 Anomaly monitoring
* 📜 Audit trail
* ⚡ FastAPI REST API
* 📖 Interactive Swagger API documentation
* 🖥️ Modern analytics dashboard

---

# 🎯 Project Goals

The goal of Strata / FlowMind is to simplify the data analytics workflow by combining data engineering, cloud data warehousing, AI, and business intelligence into one application.

Instead of manually moving between different tools, analysts can:

```text
Upload Data
     ↓
Clean & Curate
     ↓
Store in Snowflake
     ↓
Ask Questions
     ↓
Generate Insights
     ↓
Monitor Pipeline
```

---

# 📚 Future Improvements

Potential future improvements include:

* Role-based authentication
* Scheduled data pipelines
* Additional file formats such as Excel and JSON
* Advanced data quality rules
* More visualization types
* Query history
* Saved analytical questions
* Automated pipeline scheduling
* Production monitoring
* Cloud deployment
* More advanced AI agents
* Automated anomaly detection

---

# 👨‍💻 Project

**Strata / FlowMind — AI-Powered Data Analytics Pipeline**

Built with:

**Next.js + React + FastAPI + Python + Snowflake + AI**

The project demonstrates an end-to-end approach to modern data analytics, combining data ingestion, transformation, cloud data warehousing, AI-powered analytics, and pipeline monitoring in a single application.
