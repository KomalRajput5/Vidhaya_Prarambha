
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine
from . import models

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Vidhya Prarambh API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- ROUTERS ----------------

from .auth import router as auth_router
from .routes_students import router as students_router
from .routes_observations import router as observations_router
from .routes_analysis import router as analysis_router
from .routes_routines import router as routines_router
from .routes_parent_routines import router as parent_routines_router

# IMPORTANT:
# ❌ DO NOT add prefix again if router already has one

app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(students_router)        # /students
app.include_router(observations_router)    # /observations
app.include_router(analysis_router)        # /analysis
app.include_router(routines_router)        # /routines
app.include_router(parent_routines_router) # /parent-routines

# ---------------- BASIC ROUTES ----------------

@app.get("/")
async def root():
    return {"message": "Welcome to Vidhya Prarambh API", "status": "active"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Vidhya Prarambh Backend"}
