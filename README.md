# FlowMind — AI-Powered Data Analytics Pipeline

FlowMind is an AI-powered data analytics pipeline that combines **Next.js**, **FastAPI**, **Snowflake**, and **Gemini AI** to ingest data, process it into curated datasets, and answer natural-language analytical questions.

The project is designed to make data analysis easier by allowing users to ask questions such as:

* What is the total sales?
* What is the average sales?
* What is the highest sales?
* How many records are in the sales table?
* Show me the top 5 sales.
* What are the total sales by category?

The system converts natural-language questions into safe **SELECT-only SQL queries**, executes them against Snowflake, and returns human-readable answers.

## 🏗️ Architecture

![FlowMind Architecture](docs/architecture.png)

## Architecture

```text
User
  │
  ▼
Next.js Frontend
  │
  │ HTTP / JSON
  ▼
FastAPI Backend
  │
  ├── AI Query Generation
  │       │
  │       ▼
  │    Gemini AI
  │
  ├── Security Validation
  │
  ├── Audit Logging
  │
  └── Snowflake Utilities
          │
          ▼
       Snowflake
          │
          ▼
   CURATED Data
```

## Technology Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* Recharts
* Axios
* shadcn/ui components

### Backend

* Python
* FastAPI
* Uvicorn
* LangChain
* Gemini AI
* Snowflake Connector

### Database

* Snowflake
* RAW schema
* CURATED schema

## Project Structure

```text
FlowMind-project/
│
├── backend/
│   ├── app/
│   │   ├── agent_ingest.py
│   │   ├── audit.py
│   │   ├── curated_agent.py
│   │   ├── gpt_utils.py
│   │   ├── langchain_utils.py
│   │   ├── openai_agent.py
│   │   ├── security_utils.py
│   │   └── snowflake_utils.py
│   │
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   ├── lib/
│   │   ├── api.ts
│   │   └── utils.ts
│   │
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Core Features

### 1. Data Ingestion

The backend supports loading data into the Snowflake pipeline and processing it through the configured ingestion workflow.

### 2. Data Curation

Raw data can be processed into the `CURATED` schema for analytics.

### 3. AI-Powered Analytics

Users can ask questions in natural language.

For example:

```text
What is the total sales?
```

The AI identifies the relevant table and column, generates a safe SQL query, executes it, and returns the result.

### 4. SQL Security

The AI query workflow is restricted to **SELECT statements**.

The system is designed to prevent:

* INSERT
* UPDATE
* DELETE
* CREATE
* DROP
* ALTER
* Administrative SQL commands

### 5. Intelligent Column Matching

Natural-language terms are matched against available database columns.

For example:

```text
sales
```

can be matched to:

```text
SALES
```

The system also uses schema and sample-data information to improve column matching.

### 6. Audit Logging

The backend records query-related audit information such as:

* Timestamp
* Query hash
* Input length
* Result type
* Client IP

### 7. Error Handling

The pipeline includes fallback handling for situations such as:

* AI quota exhaustion
* Invalid table references
* Missing tables
* Snowflake query errors
* Schema/sample-data retrieval failures

## Snowflake Configuration

The application uses Snowflake as the data warehouse.

The current analytics workflow uses the `CURATED` schema.

Example environment configuration:

```text
SNOWFLAKE_ACCOUNT=your_account
SNOWFLAKE_USER=your_username
SNOWFLAKE_PASSWORD=your_password
SNOWFLAKE_DATABASE=your_database
SNOWFLAKE_SCHEMA=CURATED
SNOWFLAKE_WAREHOUSE=your_warehouse
SNOWFLAKE_ROLE=your_role
```

AI configuration should be stored in the backend environment file and **must never be committed to GitHub**.

Use `.env.example` as the template.

## Backend Setup

Open PowerShell in the project directory:

```powershell
cd backend
```

Create and activate the virtual environment:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

Create your local environment file:

```powershell
copy .env.example .env
```

Add your actual Snowflake and AI credentials to `.env`.

Start the backend:

```powershell
uvicorn main:app --reload --port 8000
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

## Frontend Setup

Open another terminal from the project root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create the local environment file:

```powershell
copy .env.example .env.local
```

Start the development server:

```powershell
npm run dev
```

Frontend:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint                     | Purpose                                   |
| ------ | ---------------------------- | ----------------------------------------- |
| GET    | `/api/health`                | Check backend and database connectivity   |
| GET    | `/api/metrics`               | Retrieve pipeline metrics                 |
| GET    | `/api/tables`                | List available tables                     |
| GET    | `/api/tables/{table}/schema` | Get table schema                          |
| GET    | `/api/tables/{table}/sample` | Get sample records                        |
| POST   | `/api/ingest`                | Ingest data                               |
| POST   | `/api/curate`                | Process raw data into curated data        |
| POST   | `/api/query`                 | Ask a natural-language analytics question |
| GET    | `/api/audit`                 | Retrieve audit information                |
| GET    | `/api/monitor/quick`         | Pipeline health snapshot                  |
| GET    | `/api/monitor/full`          | Detailed pipeline monitoring              |

## Example AI Query

Request:

```json
{
  "question": "What is the total sales?"
}
```

The system generates a safe analytical query against the curated dataset and returns a human-readable answer.

## Tested Analytics

The current Snowflake dataset successfully returned the following results during testing.

### Total Sales

```text
$1,565,804.26
```

### Average Sales

```text
$265.35
```

### Highest Sales

```text
$9,099.93
```

### Total Records

```text
5,901
```

### Top 5 Sales

| Rank | Customer      |     Sales |
| ---: | ------------- | --------: |
|    1 | Bill Shonely  | $9,099.93 |
|    2 | Hunter Lopez  | $5,517.97 |
|    3 | Andy Reiter   | $5,455.96 |
|    4 | Daniel Raglin | $5,399.91 |
|    5 | Todd Sumrall  | $5,234.96 |

### Sales by Category

| Category        | Total Sales |
| --------------- | ----------: |
| Office Supplies | $643,707.61 |
| Technology      | $470,588.02 |
| Furniture       | $451,508.63 |

## Security

Sensitive configuration files are excluded from version control.

The repository ignores:

```text
.env
.env.local
backend/.env
frontend/.env
venv/
node_modules/
.next/
__pycache__/
*.pyc
*.tsbuildinfo
```

**Never commit API keys, passwords, Snowflake credentials, or other secrets to GitHub.**

Use:

```text
backend/.env.example
frontend/.env.example
```

to document the required environment variables without exposing their values.

## Development Workflow

Start the backend:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --port 8000
```

Start the frontend in a second terminal:

```powershell
cd frontend
npm run dev
```

Then open:

```text
http://localhost:3000
```

The frontend communicates with the FastAPI backend running on port `8000`.

## Project Status

The core pipeline is currently functional and tested.

Verified functionality includes:

* FastAPI backend startup
* Snowflake connectivity
* Curated dataset access
* Natural-language analytics
* AI-generated SELECT queries
* Query execution
* Human-readable result generation
* Record counting
* Aggregations
* Maximum-value analysis
* Top-N analysis
* Category-level aggregation
* Audit logging
* SQL security restrictions
* Next.js frontend
* Backend/frontend communication

## Future Improvements

Potential future enhancements include:

* More advanced analytical visualizations
* Additional data-quality checks
* Query-result caching
* Improved AI quota/error handling
* More sophisticated pipeline monitoring
* Production deployment
* Role-based authentication
* Additional Snowflake data sources

## Author

Built as a data engineering and AI analytics project demonstrating:

**Python • FastAPI • Snowflake • SQL • Gemini AI • Next.js • TypeScript • Data Analytics**
