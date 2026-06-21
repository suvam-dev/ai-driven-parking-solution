# Data-Driven Parking Intelligence Platform 🚗🚦

This repository houses the **Event-Driven Congestion & Parking Intelligence Platform**—a comprehensive system designed to analyze massive datasets of urban parking violations and identify hyper-local spatial clusters (hotspots) to optimize traffic enforcement.

## 🌐 Live Deployments

The platform is running live on Vercel's Edge Network:
- **Frontend Dashboard**: [ps1-parking-detection.vercel.app](https://ps1-parking-detection.vercel.app)
- **Backend API**: [event-driven-congestion-updated.vercel.app](https://event-driven-congestion-updated.vercel.app)

---

## 🏗️ Architecture

The system is fully decoupled into a modern data pipeline, backend, and frontend:

1. **Data Pipeline (Jupyter / Pandas)**: Ingests raw traffic violation CSV data, standardizes coordinates, and applies **DBSCAN** (Density-Based Spatial Clustering of Applications with Noise) to identify severe recurring violation hotspots.
2. **Backend API (FastAPI / Python)**: Serves the processed clustered data, calculates real-time dashboard KPIs, and ranks enforcement priorities.
3. **Frontend Dashboard (Next.js / React / TypeScript)**: A highly interactive, dark-themed UI that visualizes the geospatial data via Leaflet/Folium, displaying live Kanban enforcement boards, analytics, and printable intelligence reports.

---

## 💻 Local Development Setup

To run this platform on your local machine, you will need to start both the backend and frontend servers.

### 1. Backend Setup (FastAPI)

The backend requires Python 3.9+ and uses `uvicorn`.

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On macOS/Linux:
source .venv/bin/activate
# On Windows:
.venv\Scripts\activate

# Install the Python dependencies
pip install -r requirements.txt

# Start the FastAPI backend on port 8000
uvicorn main_vercel:app --reload --host 127.0.0.1 --port 8000
```
*The API will be available at `http://127.0.0.1:8000`. You can view the automated Swagger documentation at `http://127.0.0.1:8000/docs`.*

### 2. Frontend Setup (Next.js)

The frontend requires Node.js (v18+) and npm.

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install the Node dependencies
npm install

# (Optional) If you are testing locally, ensure src/lib/api.ts points to localhost instead of the live Vercel URL.
# Start the Next.js development server
npm run dev
```
*The dashboard will be available at `http://localhost:3000`.*

---

## 📊 Data & Notebooks

The raw CSV datasets (which can exceed 100MB+) are ignored by version control to keep the repository lightweight. 
- The data processing notebooks can be found inside `backend/notebooks/`.
- The primary geospatial rendering (Folium map) output is generated as an HTML artifact and embedded securely into the frontend UI.
