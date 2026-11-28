# Autonomous Data Scientist (Nova AI) - Master Project Summary

## 1. Project Overview & Vision

**Autonomous Data Scientist** (Nova AI) is an autonomous, full-stack machine learning platform. It automates end-to-end data science workflows—from raw dataset ingestion and cleaning to feature engineering, multi-algorithm training, hyperparameter optimization, SHAP/LIME explainability, and business report generation.

### Key Value Propositions
* **End-to-End Automation**: Converts raw tabular datasets into trained, evaluated, and explained ML models without requiring manual script writing.
* **Multi-Agent Orchestration**: Employs specialized domain agents managed via a stateful **LangGraph** workflow.
* **ML Observability & Tracking**: Integrated with **MLflow** for experiment tracking, metric logging, and model artifact storage.
* **Interactive UI & Dashboards**: Built with React, Vite, and Tailwind CSS for real-time pipeline monitoring, data profiling, model comparison, and interactive reporting.

---

## 2. Technology Stack & Key Libraries

| Component | Framework / Library | Primary Purpose |
| :--- | :--- | :--- |
| **Backend Runtime** | Python 3.12, [FastAPI](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/main.py) | High-performance asynchronous REST API server |
| **Workflow Engine** | [LangGraph](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs) | Stateful multi-agent graph orchestration |
| **ORM & Database** | [SQLAlchemy](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models), SQLite | Metadata persistence (users, datasets, runs, models) |
| **Experiment Tracking** | [MLflow](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/ml_model_registry.py) | Model registry, run logging, metric comparison |
| **Hyperparameter Tuning**| Optuna | Automated hyperparameter optimization |
| **Frontend Framework** | React 18, TypeScript, Vite | Fast, responsive single-page web app |
| **Styling & UI** | Tailwind CSS, Lucide React icons | Clean, modern user experience |
| **Visualization** | Recharts, Custom Heatmap & Radar components | Interactive EDA and metric charting |
| **Testing & Quality** | Pytest, MyPy, ESLint | Unit testing, type verification, and linting |

---

## 3. Database Schema & Data Models

The backend persists domain entities using SQLAlchemy models located in [backend/models](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models):

* **User** ([user.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/user.py)): Handles user authentication credentials, roles, and timestamps.
* **Project** ([project.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/project.py)): Workspace container grouping datasets, pipelines, and models.
* **Dataset** ([dataset.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/dataset.py)): Stores file paths, row/col stats, schema info, missing value counts, and quality status.
* **PipelineRun** ([pipeline_run.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/pipeline_run.py)): Tracks graph execution states, current step, start/end timestamps, logs, and state payloads.
* **ModelArtifact** ([model_artifact.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/model_artifact.py)): ML model details, accuracy/R² metrics, MLflow run ID, hyperparameter specs, and artifact paths.
* **Report** ([report.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/report.py)): Persists generated executive reports (Markdown/HTML), key insights, and chart configs.
* **ChatHistory** ([chat_history.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/models/chat_history.py)): Stores interactive assistant conversational turns and context attachments.

---

## 4. API Endpoints Overview

The FastAPI backend exposes versioned REST and WebSocket endpoints in [backend/api/v1/endpoints](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/api/v1/endpoints):

| Category | Endpoint Path | HTTP Method | Functionality |
| :--- | :--- | :--- | :--- |
| **Auth** | `/api/v1/auth/register`, `/login` | `POST` | User signup, authentication & JWT token issuance |
| **Datasets** | `/api/v1/datasets/upload` | `POST` | Tabular file upload (CSV, Parquet) |
| | `/api/v1/datasets/` | `GET` | List user uploaded datasets |
| | `/api/v1/datasets/{id}` | `GET` | Get dataset profile, columns, statistics |
| **Pipelines**| `/api/v1/pipelines/run` | `POST` | Launch an autonomous LangGraph pipeline run |
| | `/api/v1/pipelines/{id}` | `GET` | Get live state, logs, and node status |
| **Analysis** | `/api/v1/analysis/...` | `GET/POST` | Profile data, run EDA, execute cleaning steps |
| **Experiments**|`/api/v1/experiments/` | `GET` | Retrieve MLflow experiment runs and model rankings |
| **Reports** | `/api/v1/reports/` | `GET` | Fetch generated business intelligence reports |
| **Chat & RAG**| `/api/v1/chat`, `/api/v1/rag` | `POST` | Interactive conversational query over dataset context |
| **WebSockets**| `/api/v1/ws/pipeline/{id}` | `WS` | Real-time streaming log updates during execution |

---

## 5. End-to-End Multi-Agent Execution Flow

```mermaid
graph LR
    User([User Ingests Dataset]) --> API[FastAPI Server]
    API --> Graph[LangGraph Master Graph]
    
    subgraph Multi-Agent Processing
        Graph --> P1[Planner & Ingestion]
        P1 --> P2[EDA & Cleaning]
        P2 --> P3[Feature Engineering & Model Selection]
        P3 --> P4[Training & MLflow Logging]
        P4 --> P5[Eval & Optuna Optimization Loop]
        P5 --> P6[SHAP Explainability & BI Reports]
    end
    
    P6 --> DB[(SQLite & MLflow Registry)]
    DB --> UI[React Frontend Dashboard]
```

### 14 Agent Nodes Summary:
1. **`planner_node`**: Formulates execution plan based on user instructions.
2. **`analyzer_node`**: Analyzes column types, missingness, and candidate target variables.
3. **`cleaning_node`**: Performs missing value imputation, type casting, duplicate & outlier handling.
4. **`eda_node`**: Computes correlation matrix, distribution metrics, and charts.
5. **`problem_detection_node`**: Identifies task type (`Classification` or `Regression`) and optimization targets.
6. **`feature_node`**: Encodes categorical features, scales numerical features, creates interactions.
7. **`model_select_node`**: Picks candidate algorithms (XGBoost, RandomForest, LightGBM, etc.).
8. **`train_node`**: Splits dataset, fits candidates, registers runs in MLflow.
9. **`eval_node`**: Scores candidates across precision, recall, F1, ROC-AUC, RMSE, MAE, R².
10. **`evaluate_performance`**: Autonomous router checking target score vs max attempt count.
11. **`optimize_node`**: Executes Optuna hyperparameter optimization trials.
12. **`explain_node`**: Generates SHAP importance rankings and feature impacts.
13. **`insight_node`**: Converts statistical findings into actionable business insights.
14. **`report_node`**: Produces formatted Markdown & HTML reports for the UI.

---

## 6. Frontend Application Layout

The React application ([frontend/src](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src)) features a responsive interface:

* **[DashboardPage.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/dashboard/DashboardPage.tsx)**: Displays top metrics, dataset count, active running pipelines, recent model performance.
* **[DatasetsPage.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/datasets/DatasetsPage.tsx)**: Drag-and-drop file upload, dataset profiling, schema browser, data preview.
* **[PipelineView.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/PipelineView.tsx)**: Interactive node graph showing execution progression, agent logs, live state variables.
* **[ExperimentsPage.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/experiments/ExperimentsPage.tsx)**: Model comparison table, ROC curve plots, hyperparameter comparison, metric radar charts.
* **[Reports.tsx](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/frontend/src/pages/Reports.tsx)**: Full business executive report viewer, chart visualizations, export features.

---

## 7. Developer Quickstart Guide

### 1. Requirements
* Python 3.12+
* Node.js 18+ / npm

### 2. Startup Commands
```bash
# Install all dependencies (Backend + Frontend)
make install

# Start Backend Server (http://127.0.0.1:8000)
make backend

# Start Frontend Dev Server (http://127.0.0.1:5173)
make frontend
```

### 3. Verification & Testing Commands
```bash
# Run backend pytest suite
make test

# Run code formatters and linters
make lint

# Run type checking across codebase
make type-check
```
