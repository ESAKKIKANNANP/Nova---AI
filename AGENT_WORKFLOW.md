# Autonomous Data Scientist - Agent Workflow & Information Flow

## 1. Master Architecture & Pipeline Sequence

The **Autonomous Data Scientist** system processes datasets through a 4-phase, 13-node stateful workflow orchestrated using **LangGraph**. The workflow maintains a centralized state object (`GraphState`) that accumulates context, metadata, dataframes, and ML metrics across steps.

```mermaid
graph TD
    %% Phase 1: Preparation
    subgraph Phase 1: Ingestion & Data Profiling
        A[planner_node] --> B[analyzer_node]
        B --> C[cleaning_node]
        C --> D[eda_node]
        D --> E[problem_detection_node]
    end

    %% Phase 2: Modeling
    subgraph Phase 2: ML Pipeline & Candidate Training
        E --> F[feature_node]
        F --> G[model_select_node]
        G --> H[train_node]
        H --> I[eval_node]
    end

    %% Phase 3: Loop
    subgraph Phase 3: Autonomous Optimization Loop
        I --> J{evaluate_performance Router}
        J -- Below Target & Attempts Left --> K[optimize_node]
        K --> I
    end

    %% Phase 4: Reporting
    subgraph Phase 4: Explainability & Business Intelligence
        J -- Meets Target OR Max Attempts Reached --> L[explain_node]
        L --> M[insight_node]
        M --> N[report_node]
        N --> O((END))
    end
```

---

## 2. Agent Node Breakdown & Information Flow

### Phase 1: Dataset Ingestion & Profiling

#### 1. Planner Agent (`planner_node`)
* **File**: [planner_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/planner_node.py) | [planner_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/planner_agent.py)
* **Input State**: `dataset_path`, `user_instructions`, `session_id`
* **Function**: Analyzes user intent, sets up the execution plan, and initializes task goals.
* **Output State Additions**: `execution_plan` (list of planned pipeline steps, execution constraints).

#### 2. Analyzer Agent (`analyzer_node`)
* **File**: [analyzer_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/analyzer_node.py) | [analyzer_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/analyzer_agent.py)
* **Input State**: `dataset_path`
* **Function**: Reads raw dataset CSV/Parquet, infers column types (numeric, categorical, datetime), calculates row/col counts, missing percentage, and identifies target variable candidates.
* **Output State Additions**: `data_profile` (shape, column metadata, target column, dataset summary).

#### 3. Data Cleaning Agent (`cleaning_node`)
* **File**: [cleaning_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/cleaning_node.py)
* **Input State**: `dataset_path`, `data_profile`
* **Function**: Handles missing value imputation (median/mode/KNN), duplicate removal, data type casting, and outlier filtering.
* **Output State Additions**: `cleaned_dataset_path`, `cleaning_metadata` (imputation rules applied, dropped rows/cols).

#### 4. EDA Agent (`eda_node`)
* **File**: [eda_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/eda_node.py) | [eda_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/eda/eda_agent.py)
* **Input State**: `cleaned_dataset_path`, `data_profile`
* **Function**: Calculates correlation matrices, distribution skewness, feature-target correlations, and generates chart metadata (histograms, heatmaps).
* **Output State Additions**: `eda_summary` (correlations, distribution anomalies, top correlated features with target).

#### 5. Problem Detection Agent (`problem_detection_node`)
* **File**: [problem_detection_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/problem_detection_node.py) | [problem_detection_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/problem_detection_agent.py)
* **Input State**: `data_profile`, `eda_summary`
* **Function**: Formally classifies the ML task (`Binary Classification`, `Multiclass Classification`, or `Regression`), detects class imbalance or extreme skewness.
* **Output State Additions**: `problem_type`, `problem_metadata` (class distribution ratios, evaluation metric target e.g. `F1-Score` vs `RMSE`).

---

### Phase 2: Feature Engineering & Model Candidates

#### 6. Feature Engineering Agent (`feature_node`)
* **File**: [feature_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/feature_node.py) | [feature_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/feature_engineering/feature_agent.py)
* **Input State**: `cleaned_dataset_path`, `problem_metadata`
* **Function**: One-Hot / Target encoding, feature scaling (Standard/MinMax), interaction terms creation, variance threshold filtering.
* **Output State Additions**: `processed_dataset_path`, `feature_engineering_metadata` (features added, encoded columns map).

#### 7. Model Selection Agent (`model_select_node`)
* **File**: [model_select_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/model_select_node.py) | [model_selector_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/model_selection/model_selector_agent.py)
* **Input State**: `problem_type`, `data_profile`
* **Function**: Selects candidate baseline ML models appropriate for dataset size and problem type (e.g. `RandomForest`, `XGBoost`, `LightGBM`, `LogisticRegression`, `Ridge`).
* **Output State Additions**: `candidate_models` (list of model algorithm identifiers & default hyperparameter dictionaries).

#### 8. Training Agent (`train_node`)
* **File**: [train_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/train_node.py) | [training_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/training_agent.py)
* **Input State**: `processed_dataset_path`, `candidate_models`, `problem_type`
* **Function**: Splits train/test sets, fits candidate models, logs runs to **MLflow**, identifies the top baseline model (`winning_model`).
* **Output State Additions**: `trained_models` (model file paths/pointers), `winning_model` identifier, baseline performance metrics.

#### 9. Evaluation Agent (`eval_node`)
* **File**: [eval_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/eval_node.py) | [evaluation_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/evaluation_agent.py)
* **Input State**: `trained_models`, `problem_type`
* **Function**: Evaluates precision, recall, F1, ROC-AUC (for classification) or RMSE, MAE, R² (for regression); calculates cross-validation metrics.
* **Output State Additions**: `execution_results.eval_node` (raw performance dictionary for all candidates).

---

### Phase 3: Autonomous Optimization Loop

#### 10. Performance Evaluator Router (`evaluate_performance`)
* **File**: [routers.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/routers.py#L12-L58)
* **Routing Logic**:
  * Checks if `current_best_score` >= `target_metric_threshold` (e.g., Accuracy/R² >= 0.90).
  * If score target met OR `optimization_attempts` >= `max_optimization_attempts` (default 3), routes to `explain_node`.
  * Otherwise, routes to `optimize_node`.

#### 11. Optimization Agent (`optimize_node`)
* **File**: [optimize_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/optimize_node.py) | [optimization_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/optimization_agent.py)
* **Input State**: `winning_model`, `optimization_attempts`, `processed_dataset_path`
* **Function**: Performs Optuna hyperparameter optimization trials on the winning algorithm, fits the optimized candidate (`{winning_model}_optimized`).
* **Output State Additions**: Increments `optimization_attempts`, registers new model in MLflow, loops back to `eval_node` for re-scoring.

---

### Phase 4: Explainability, Business Intelligence & Reporting

#### 12. Explainability Agent (`explain_node`)
* **File**: [explain_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/explain_node.py) | [explainability_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/explainability_agent.py)
* **Input State**: Final winning model, test set
* **Function**: Computes global & local feature importance, SHAP summary values, partial dependence data, and key decision drivers.
* **Output State Additions**: `explainability_results` (feature importance rankings, SHAP impact scores).

#### 13. Business Insight Agent (`insight_node`)
* **File**: [insight_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/insight_node.py) | [business_insight_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/business_insight_agent.py)
* **Input State**: `data_profile`, `eda_summary`, `eval_results`, `explainability_results`
* **Function**: Synthesizes ML statistical results into actionable business domain insights, key drivers, and risk analyses.
* **Output State Additions**: `business_insights` (executive bullet points, ROI recommendations, actionable takeaways).

#### 14. Report Generation Agent (`report_node`)
* **File**: [report_node.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/nodes/report_node.py) | [report_generation_agent.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/agents/report_generation_agent.py)
* **Input State**: Entire aggregated `GraphState`
* **Function**: Generates complete Markdown & HTML executive reports, formats chart structures, compiles final output payload for frontend UI and REST API.
* **Output State Additions**: `final_report` (Markdown string, JSON summary, chart render specs).

---

## 3. Shared State Contract (`GraphState`)

The central state dictionary schema ([state.py](file:///Users/esakkikannan/Autonomous%20Data%20Scientist/backend/graphs/state.py)) updated across agents:

| Key Name | Data Type | Populated By Node |
| :--- | :--- | :--- |
| `session_id` | `str` | Entry point |
| `dataset_path` | `str` | Entry point |
| `user_instructions` | `str` | Entry point |
| `execution_plan` | `List[str]` | `planner_node` |
| `data_profile` | `Dict[str, Any]` | `analyzer_node` |
| `cleaned_dataset_path` | `str` | `cleaning_node` |
| `eda_summary` | `Dict[str, Any]` | `eda_node` |
| `problem_type` | `str` | `problem_detection_node` |
| `processed_dataset_path` | `str` | `feature_node` |
| `candidate_models` | `List[Dict]` | `model_select_node` |
| `execution_results` | `Dict[str, Any]` | `train_node`, `eval_node` |
| `optimization_attempts` | `int` | `optimize_node` |
| `explainability_results` | `Dict[str, Any]` | `explain_node` |
| `business_insights` | `Dict[str, Any]` | `insight_node` |
| `final_report` | `Dict[str, Any]` | `report_node` |
