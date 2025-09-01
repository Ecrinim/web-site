from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import hashlib
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
JWT_SECRET = "your-secret-key-change-in-production"
JWT_ALGORITHM = "HS256"

# LLM Chat initialization
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Models
class Admin(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminLogin(BaseModel):
    username: str
    password: str

class AdminToken(BaseModel):
    access_token: str
    token_type: str

class BlogPost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    excerpt: str
    image_url: Optional[str] = None
    category: str = "genel"
    tags: List[str] = []
    published: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BlogPostCreate(BaseModel):
    title: str
    content: str
    excerpt: str
    image_url: Optional[str] = None
    category: str = "genel"
    tags: List[str] = []
    published: bool = False

class BlogPostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    excerpt: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    published: Optional[bool] = None

class PersonalInfo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    first_name: str = "Ahmet"
    last_name: str = "Yılmaz"
    title: str = "Full Stack Developer"
    bio: str = "Modern web teknolojileri ile çözümler üreten tutkulu bir developer."
    email: str = "ahmet@example.com"
    phone: str = "+90 555 123 4567"
    location: str = "İstanbul, Türkiye"
    instagram: str = "https://instagram.com/ahmetyilmaz"
    github: str = "https://github.com/ahmetyilmaz"
    linkedin: str = "https://linkedin.com/in/ahmetyilmaz"
    twitter: str = "https://twitter.com/ahmetyilmaz"
    website: str = "https://ahmetyilmaz.dev"
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PersonalInfoUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    title: Optional[str] = None
    bio: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    instagram: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None
    twitter: Optional[str] = None
    website: Optional[str] = None

class SiteSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    site_title: str = "Ahmet Yılmaz - Full Stack Developer"
    site_description: str = "Modern web geliştirme çözümleri ile projelerinizi hayata geçiriyorum"
    site_keywords: str = "full stack developer, web geliştirme, react, nodejs, python"
    skills: List[str] = []
    services: List[Dict[str, str]] = []
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIBlogRequest(BaseModel):
    topic: str
    category: str = "genel"
    tags: List[str] = []
    language: str = "tr"

# Helper functions
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, password_hash: str) -> bool:
    return hash_password(password) == password_hash

def create_access_token(data: dict):
    return jwt.encode(data, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Kimlik doğrulama başarısız"
            )
        return username
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Kimlik doğrulama başarısız"
        )

# Initialize default data
async def init_data():
    # Create default admin if not exists
    admin_exists = await db.admins.find_one({"username": "admin"})
    if not admin_exists:
        default_admin = Admin(
            username="admin",
            password_hash=hash_password("admin123")
        )
        await db.admins.insert_one(default_admin.dict())
    
    # Create default personal info if not exists
    personal_exists = await db.personal_info.find_one()
    if not personal_exists:
        default_personal = PersonalInfo(
            first_name="Ahmet",
            last_name="Yılmaz",
            title="Full Stack Developer",
            bio="Modern web teknolojileri ile yaratıcı çözümler geliştiren tutkulu bir yazılım geliştirici. React, Node.js, Python ve modern teknolojilerle kullanıcı odaklı uygulamalar inşa ediyorum.",
            email="ahmet@example.com",
            instagram="https://instagram.com/ahmetyilmaz",
            github="https://github.com/ahmetyilmaz",
            linkedin="https://linkedin.com/in/ahmetyilmaz",
            twitter="https://twitter.com/ahmetyilmaz"
        )
        await db.personal_info.insert_one(default_personal.dict())
    
    # Create default site settings if not exists
    settings_exists = await db.site_settings.find_one()
    if not settings_exists:
        default_settings = SiteSettings(
            site_title="Ahmet Yılmaz - Full Stack Developer",
            site_description="Modern web geliştirme çözümleri ile projelerinizi hayata geçiriyorum",
            site_keywords="full stack developer, web geliştirme, react, nodejs, python, javascript",
            skills=[
                "React", "Node.js", "Python", "FastAPI", "MongoDB", 
                "JavaScript", "TypeScript", "Docker", "AWS", "Git",
                "Vue.js", "PostgreSQL", "Redis", "GraphQL", "REST API"
            ],
            services=[
                {
                    "title": "Web Uygulama Geliştirme",
                    "description": "Modern teknolojilerle ölçeklenebilir web uygulamaları",
                    "icon": "globe"
                },
                {
                    "title": "API Geliştirme",
                    "description": "RESTful ve GraphQL API tasarımı ve geliştirme",
                    "icon": "server"
                },
                {
                    "title": "Veritabanı Tasarımı",
                    "description": "Optimize edilmiş veritabanı mimarisi ve yönetimi",
                    "icon": "database"
                },
                {
                    "title": "DevOps & Deployment",
                    "description": "Otomatik deployment ve altyapı yönetimi",
                    "icon": "zap"
                }
            ]
        )
        await db.site_settings.insert_one(default_settings.dict())

# Routes
@api_router.get("/")
async def root():
    return {"message": "Ahmet Yılmaz - Full Stack Developer API"}

# Admin routes
@api_router.post("/admin/login", response_model=AdminToken)
async def admin_login(admin_data: AdminLogin):
    admin = await db.admins.find_one({"username": admin_data.username})
    if not admin or not verify_password(admin_data.password, admin["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Kullanıcı adı veya şifre hatalı"
        )
    
    access_token = create_access_token(data={"sub": admin["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/admin/me")
async def get_current_admin(current_user: str = Depends(verify_token)):
    admin = await db.admins.find_one({"username": current_user})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin bulunamadı")
    return {"username": admin["username"], "id": admin["id"]}

# Personal Info routes
@api_router.get("/personal-info", response_model=PersonalInfo)
async def get_personal_info():
    personal = await db.personal_info.find_one()
    if not personal:
        await init_data()
        personal = await db.personal_info.find_one()
    return PersonalInfo(**personal)

@api_router.put("/admin/personal-info", response_model=PersonalInfo)
async def update_personal_info(info_data: PersonalInfoUpdate, current_user: str = Depends(verify_token)):
    update_data = {k: v for k, v in info_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.personal_info.update_one({}, {"$set": update_data}, upsert=True)
    updated_info = await db.personal_info.find_one()
    return PersonalInfo(**updated_info)

# Blog routes
@api_router.get("/blog", response_model=List[BlogPost])
async def get_blog_posts(published_only: bool = False, limit: int = 10, skip: int = 0):
    query = {"published": True} if published_only else {}
    posts = await db.blog_posts.find(query).sort("created_at", -1).skip(skip).limit(limit).to_list(1000)
    return [BlogPost(**post) for post in posts]

@api_router.get("/blog/{post_id}", response_model=BlogPost)
async def get_blog_post(post_id: str):
    post = await db.blog_posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Blog yazısı bulunamadı")
    return BlogPost(**post)

@api_router.post("/admin/blog", response_model=BlogPost)
async def create_blog_post(post_data: BlogPostCreate, current_user: str = Depends(verify_token)):
    post = BlogPost(**post_data.dict())
    await db.blog_posts.insert_one(post.dict())
    return post

@api_router.put("/admin/blog/{post_id}", response_model=BlogPost)
async def update_blog_post(post_id: str, post_data: BlogPostUpdate, current_user: str = Depends(verify_token)):
    post = await db.blog_posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Blog yazısı bulunamadı")
    
    update_data = {k: v for k, v in post_data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.blog_posts.update_one({"id": post_id}, {"$set": update_data})
    updated_post = await db.blog_posts.find_one({"id": post_id})
    return BlogPost(**updated_post)

@api_router.delete("/admin/blog/{post_id}")
async def delete_blog_post(post_id: str, current_user: str = Depends(verify_token)):
    result = await db.blog_posts.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog yazısı bulunamadı")
    return {"message": "Blog yazısı başarıyla silindi"}

# AI Blog Generation
@api_router.post("/admin/blog/ai-generate", response_model=BlogPost)
async def generate_ai_blog(request: AIBlogRequest, current_user: str = Depends(verify_token)):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=400, detail="AI servisi yapılandırılmamış")
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"blog-generation-{uuid.uuid4()}",
            system_message="Sen profesyonel bir Türk teknoloji bloggerisin. Web geliştirme, programlama ve teknoloji hakkında ilgi çekici, bilgilendirici blog yazıları yazıyorsun. Yanıtını JSON formatında ver: 'title', 'content' ve 'excerpt' alanları ile. İçerik HTML formatında olmalı ve pratik örnekler içermeli. Tamamen Türkçe yaz."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(
            text=f"'{request.topic}' konusunda kapsamlı bir blog yazısı yaz. Türk developerlar için faydalı olacak pratik örnekler, kod snippetleri ve açıklamalar ekle. Yazı en az 800 kelime olmalı ve SEO dostu olmalı."
        )
        
        response = await chat.send_message(user_message)
        
        # Parse AI response
        import json
        try:
            blog_data = json.loads(response)
            title = blog_data.get('title', request.topic)
            content = blog_data.get('content', response)
            excerpt = blog_data.get('excerpt', content[:200] + "...")
        except:
            title = f"{request.topic} Hakkında"
            content = response
            excerpt = response[:200] + "..."
        
        post_data = BlogPostCreate(
            title=title,
            content=content,
            excerpt=excerpt,
            category=request.category,
            tags=request.tags,
            published=False
        )
        
        post = BlogPost(**post_data.dict())
        await db.blog_posts.insert_one(post.dict())
        return post
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI blog üretimi başarısız: {str(e)}")

# Site settings routes
@api_router.get("/settings", response_model=SiteSettings)
async def get_site_settings():
    settings = await db.site_settings.find_one()
    if not settings:
        await init_data()
        settings = await db.site_settings.find_one()
    return SiteSettings(**settings)

@api_router.put("/admin/settings", response_model=SiteSettings)
async def update_site_settings(settings_data: dict, current_user: str = Depends(verify_token)):
    settings_data["updated_at"] = datetime.now(timezone.utc)
    await db.site_settings.update_one({}, {"$set": settings_data}, upsert=True)
    updated_settings = await db.site_settings.find_one()
    return SiteSettings(**updated_settings)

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

@app.on_event("startup")
async def startup_event():
    await init_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()