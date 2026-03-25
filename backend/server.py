from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import hashlib
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# KeyAuth Configuration
KEYAUTH_NAME = os.environ.get('KEYAUTH_NAME', 'BLACKXTOM')
KEYAUTH_OWNERID = os.environ.get('KEYAUTH_OWNERID', 'Yp1Kd8Lr8W')
KEYAUTH_VERSION = os.environ.get('KEYAUTH_VERSION', '1.0')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class KeyAuthLogin(BaseModel):
    username: str
    password: str


class KeyAuthResponse(BaseModel):
    success: bool
    message: str
    session_id: Optional[str] = None
    username: Optional[str] = None
    subscription: Optional[str] = None
    expiry: Optional[str] = None


class UserSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    mouse_acceleration: int = 0
    index_value: int = 0
    zx_value: int = 54
    yx_value: int = 23
    boost_fps_v1: bool = False
    boost_fps_v2: bool = False
    keyboard_optimizer: bool = False
    network_optimizer: bool = False
    mouse_optimizer: bool = False
    zero_input_lag: bool = False
    monitor_1ms: bool = False
    fullscreen_fix: bool = False
    gpu_tweaks: bool = False
    live_counter: bool = False
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserSettingsUpdate(BaseModel):
    mouse_acceleration: Optional[int] = None
    index_value: Optional[int] = None
    zx_value: Optional[int] = None
    yx_value: Optional[int] = None
    dpi_value: Optional[int] = None
    x_sensitivity: Optional[float] = None
    y_sensitivity: Optional[float] = None
    boost_fps_v1: Optional[bool] = None
    boost_fps_v2: Optional[bool] = None
    keyboard_optimizer: Optional[bool] = None
    network_optimizer: Optional[bool] = None
    mouse_optimizer: Optional[bool] = None
    zero_input_lag: Optional[bool] = None
    monitor_1ms: Optional[bool] = None
    fullscreen_fix: Optional[bool] = None
    gpu_tweaks: Optional[bool] = None
    live_counter: Optional[bool] = None


# KeyAuth API Integration
class KeyAuthClient:
    BASE_URL = "https://keyauth.win/api/1.2/"
    
    def __init__(self, name: str, ownerid: str, version: str):
        self.name = name
        self.ownerid = ownerid
        self.version = version
        self.session_id = None
        self.initialized = False
    
    def init_session(self) -> dict:
        """Initialize a new KeyAuth session"""
        data = {
            "type": "init",
            "name": self.name,
            "ownerid": self.ownerid,
            "ver": self.version
        }
        
        try:
            response = requests.post(self.BASE_URL, data=data, timeout=10)
            result = response.json()
            
            if result.get("success"):
                self.session_id = result.get("sessionid")
                self.initialized = True
                return {"success": True, "session_id": self.session_id}
            else:
                return {"success": False, "message": result.get("message", "Init failed")}
        except Exception as e:
            logging.error(f"KeyAuth init error: {e}")
            return {"success": False, "message": str(e)}
    
    def user_login(self, username: str, password: str, hwid: str = None) -> dict:
        """Login with username and password"""
        if not self.initialized:
            init_result = self.init_session()
            if not init_result.get("success"):
                return init_result
        
        if hwid is None:
            hwid = hashlib.sha256(str(uuid.uuid4()).encode()).hexdigest()[:32]
        
        data = {
            "type": "login",
            "username": username,
            "pass": password,
            "sessionid": self.session_id,
            "name": self.name,
            "ownerid": self.ownerid,
            "hwid": hwid
        }
        
        try:
            response = requests.post(self.BASE_URL, data=data, timeout=10)
            result = response.json()
            
            if result.get("success"):
                info = result.get("info", {})
                return {
                    "success": True,
                    "message": "Login successful",
                    "session_id": self.session_id,
                    "username": info.get("username", username),
                    "subscription": info.get("subscriptions", [{}])[0].get("subscription", "Premium") if info.get("subscriptions") else "Premium",
                    "expiry": info.get("subscriptions", [{}])[0].get("expiry", "N/A") if info.get("subscriptions") else "N/A"
                }
            else:
                return {
                    "success": False,
                    "message": result.get("message", "Invalid username or password")
                }
        except Exception as e:
            logging.error(f"KeyAuth login error: {e}")
            return {"success": False, "message": str(e)}


# Global KeyAuth client
keyauth_client = KeyAuthClient(KEYAUTH_NAME, KEYAUTH_OWNERID, KEYAUTH_VERSION)


# Routes
@api_router.get("/")
async def root():
    return {"message": "XTOM AI AIMLOCK MOUSE API v1.0"}


@api_router.post("/auth/login", response_model=KeyAuthResponse)
async def keyauth_login(login_data: KeyAuthLogin):
    """Authenticate user with KeyAuth username/password"""
    result = keyauth_client.user_login(login_data.username, login_data.password)
    
    if result.get("success"):
        # Store session in database
        session_doc = {
            "session_id": result.get("session_id"),
            "username": result.get("username"),
            "subscription": result.get("subscription"),
            "expiry": result.get("expiry"),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.sessions.update_one(
            {"session_id": result.get("session_id")},
            {"$set": session_doc},
            upsert=True
        )
    
    return KeyAuthResponse(**result)


@api_router.get("/auth/verify/{session_id}")
async def verify_session(session_id: str):
    """Verify if a session is valid"""
    session = await db.sessions.find_one({"session_id": session_id}, {"_id": 0})
    if session:
        return {"valid": True, "session": session}
    return {"valid": False}


@api_router.post("/settings/{session_id}")
async def save_settings(session_id: str, settings: UserSettingsUpdate):
    """Save user settings"""
    # Verify session exists
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    settings_dict = settings.model_dump(exclude_none=True)
    settings_dict["session_id"] = session_id
    settings_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.user_settings.update_one(
        {"session_id": session_id},
        {"$set": settings_dict},
        upsert=True
    )
    
    return {"success": True, "message": "Settings saved"}


@api_router.get("/settings/{session_id}")
async def get_settings(session_id: str):
    """Get user settings"""
    settings = await db.user_settings.find_one({"session_id": session_id}, {"_id": 0})
    if settings:
        return settings
    
    # Return default settings
    return {
        "session_id": session_id,
        "mouse_acceleration": 0,
        "index_value": 0,
        "zx_value": 54,
        "yx_value": 23,
        "dpi_value": 800,
        "x_sensitivity": 1.0,
        "y_sensitivity": 1.0,
        "boost_fps_v1": False,
        "boost_fps_v2": False,
        "keyboard_optimizer": False,
        "network_optimizer": False,
        "mouse_optimizer": False,
        "zero_input_lag": False,
        "monitor_1ms": False,
        "fullscreen_fix": False,
        "gpu_tweaks": False,
        "live_counter": False
    }


@api_router.post("/clear-temp/{session_id}")
async def clear_temp(session_id: str):
    """Simulate clearing temp files"""
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Simulate temp file clearing
    return {
        "success": True,
        "message": "Temp files cleared",
        "files_removed": 42,
        "space_freed": "128 MB"
    }


@api_router.post("/apply-settings/{session_id}")
async def apply_settings(session_id: str):
    """Apply settings to system (simulated)"""
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    settings = await db.user_settings.find_one({"session_id": session_id}, {"_id": 0})
    
    return {
        "success": True,
        "message": "Settings applied successfully",
        "applied_settings": settings or {}
    }


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
