# Autonomous Data Scientist (Nova AI) - Overall Project Report

## 1. Executive Summary & Overview

**Autonomous Data Scientist** (internal codename / repo name: *Nova AI*) is an end-to-end multi-agent AI platform for automated data science, dataset ingestion, exploratory analysis, machine learning modeling, model tracking, and executive business reporting.

The system empowers users to upload tabular datasets, trigger autonomous multi-agent pipelines, inspect interactive visualizations, compare trained machine learning models, and generate comprehensive reports automatically.

---

## 2. Technical Stack

| Domain | Technology / Libraries |
| :--- | :--- |
| **Backend Framework** | Python 3.12, [FastAPI](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/main.py) |
| **Agentic Workflow** | [LangGraph](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs) (Stateful multi-agent orchestration) |
| **Database & ORM** | [SQLAlchemy](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/db), SQLite (local development mode) |
| **ML Tracking & Registry** | [MLflow](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/ml_model_registry.py) |
| **Frontend Framework** | React 18, TypeScript, Vite, Tailwind CSS |
| **UI Components & Icons** | Lucide React, Custom Recharts & Dashboard Components |
| **Observability** | Prometheus metrics, structured JSON logging |

---

## 3. Architecture & Multi-Agent Ecosystem

The core strength of the platform lies in its specialized autonomous agent ecosystem orchestrated via **LangGraph**:

```mermaid
graph TD
    A[LangGraph Pipeline Orchestrator] --> B[Data Ingestion Agent]
    B --> C[EDA & Profile Agent]
    C --> D[Feature Engineering Agent]
    D --> E[Model Selection & Training Agent]
    E --> F[Evaluation & Explainability Agent]
    F --> G[BI & Report Generation Agent]
    
    subgraph Quality Assurance
        H[Critic Agent]
    end
    H -. Audits & Validates .-> C
    H -. Audits & Validates .-> E
    H -. Audits & Validates .-> G
```

### Specialized Agents Overview ([backend/agents](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents))
* **Ingestion Agent** ([ingestion_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/data_ingestion/ingestion_agent.py)): Validates schemas, detects data formats, handles missing values, and checks data quality.
* **EDA Agent** ([eda_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/eda/eda_agent.py)): Computes descriptive statistics, distributions, correlation matrices, and identifies anomalies.
* **Feature Engineering Agent** ([feature_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/feature_engineering/feature_agent.py)): Performs automated feature creation, scaling, encoding, and selection.
* **Model Selection & Training Agent** ([model_selector_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/model_selection/model_selector_agent.py)): Evaluates multiple ML algorithms (e.g., Random Forest, XGBoost, LightGBM, Logistic Regression).
* **Optimization Agent** ([optimization_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/optimization_agent.py)): Tunes hyperparameters and optimizes model cross-validation performance.
* **Evaluation & Explainability Agent** ([explainability_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/explainability_agent.py)): Computes feature importance, SHAP/LIME interpretations, and error analyses.
* **Business Intelligence & Reporting Agent** ([report_generation_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/report_generation_agent.py)): Translates complex technical ML findings into natural language executive summaries and charts.
* **Critic Agent** ([critic_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/critic/critic_agent.py)): Audits interim outputs, ensures quality controls, and prevents hallucinations or flawed modeling choices.

---

## 4. Frontend & User Interface

The React frontend ([frontend/src](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src)) provides an intuitive dashboard for interactive workflow execution:

* **Dashboard Page** ([Dashboard.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/Dashboard.tsx)): High-level metrics, active pipelines, recent datasets, and platform status.
* **Datasets Management** ([DatasetsPage.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/datasets/DatasetsPage.tsx)): Dataset upload, profiling, schema inspection, and data quality check summaries.
* **Pipeline Execution View** ([PipelineView.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/PipelineView.tsx)): Real-time visualization of agent steps, execution timelines, node status, and stream logs.
* **Experiments & Model Comparison** ([ExperimentsPage.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/experiments/ExperimentsPage.tsx)): Comparative analysis of ML model runs, hyperparameters, accuracy, ROC curves, and metric radars.
* **BI Dashboards & Reports** ([Reports.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/Reports.tsx)): Downloadable and interactive analytical reports summarizing key business metrics and dataset insights.

---

## 5. Repository Structure

```
Autonomous Data Scientist/
├── backend/
│   ├── agents/          # Autonomous agent implementations & registries
│   ├── api/             # FastAPI routers, middleware, and schemas (v1 endpoints)
│   ├── app/             # Application lifecycle setup
│   ├── db/              # SQLAlchemy database models, sessions, and migrations
│   ├── graphs/          # LangGraph graph definitions and state workflows
│   ├── models/          # Core domain data models
│   ├── services/        # Business logic services (ML, dataset processing, execution)
│   ├── tools/           # Custom tools available to agents
│   ├── main.py          # FastAPI application entry point
│   └── worker.py        # Background task worker
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios API clients
│   │   ├── components/  # Layout, Charts, Pipelines, and UI elements
│   │   ├── pages/       # Application views (Dashboard, Datasets, Pipelines, Reports)
│   │   └── App.tsx      # Main application router and state wrapper
│   ├── package.json     # Node dependencies & scripts
│   └── vite.config.ts   # Vite bundler configuration
├── docs/                # Architecture and user documentation
├── Makefile             # One-command quickstart, testing, and linting
└── README.md            # Project quickstart guide
```

---

## 6. How to Run & Maintain the Project

### Local Development Quickstart

1. **Install Dependencies**
   ```bash
   make install
   ```

2. **Start Backend Server** (Runs at `http://127.0.0.1:8000`)
   ```bash
   make backend
   ```

3. **Start Frontend Client** (Runs at `http://127.0.0.1:5173`)
   ```bash
   make frontend
   ```

4. **Testing & Quality Assurance**
   ```bash
   make test       # Executes Pytest suite
   make lint       # Runs code formatters & linters
   make type-check # Runs MyPy / TypeScript type checkers
   ```
