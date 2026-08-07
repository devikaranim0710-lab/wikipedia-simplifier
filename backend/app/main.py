import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables
load_dotenv()

from app.database.db import Base, engine
from app.api.routes import router

# Create SQLite database tables if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Wikipedia Simplifier AI API",
    description="FastAPI Backend for fetching, simplifying, and chatting with Wikipedia articles.",
    version="1.0.0",
)

# Configure CORS (defaults to allow all origins to prevent Vercel connection blocks)
origins_str = os.getenv("CORS_ORIGINS", "*")
origins = [o.strip() for o in origins_str.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if "*" in origins else origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router with the /api prefix so it matches your frontend calls
app.include_router(router, prefix="/api")


@app.get("/")
def root():
    return {
        "status": "online",
        "app": "Wikipedia Simplifier AI API",
        "docs": "/docs"
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)