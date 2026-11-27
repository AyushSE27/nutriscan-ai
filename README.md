# NutriScan AI

AI-powered nutritional intelligence platform built with **FastAPI**, **React + Vite**, **SQLite**, and **Scikit-learn / Bayesian Updating / SHAP**.

## Project Structure

- `backend/` — FastAPI server, SQLAlchemy models, authentication, health profile, Indian food diary, symptom/lab routes, and ML prediction endpoint
- `frontend/` — React + Vite dashboard (`port 3000`) for login, profile, Indian food multi-select logging, symptoms/lab entry, and deficiency risk view
- `ml_workspace/` — Training pipeline (`train_model.py`) and dataset generation

## Setup & Run Locally

### 1. Backend (FastAPI on Port 8000)
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate`
4. `pip install fastapi uvicorn sqlalchemy pydantic requests joblib pandas scikit-learn shap`
5. `python ..\ml_workspace\train_model.py`
6. `python -m uvicorn app.main:app --reload`

### 2. Frontend (React + Vite on Port 3000)
1. `cd frontend`
2. `npm install`
3. `npx vite --port 3000`