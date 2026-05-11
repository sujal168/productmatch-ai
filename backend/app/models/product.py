"""Product Data Models"""

from pydantic import BaseModel, Field
from typing import Optional, Dict, List
from datetime import datetime
from enum import Enum

class Platform(str, Enum):
    """E-commerce platforms"""
    AMAZON = "amazon"
    FLIPKART = "flipkart"

class Availability(str, Enum):
    """Product availability status"""
    IN_STOCK = "in-stock"
    OUT_OF_STOCK = "out-of-stock"
    LIMITED = "limited"

class ProductBase(BaseModel):
    """Base product model"""
    platform: Platform
    productName: str = Field(..., min_length=3)
    price: float = Field(..., gt=0)
    rating: float = Field(default=0, ge=0, le=5)
    imageUrl: Optional[str] = None
    productUrl: str

class ProductCreate(ProductBase):
    """Product creation model"""
    description: Optional[str] = None
    originalPrice: Optional[float] = None
    reviewCount: int = 0
    category: Optional[str] = None
    brand: Optional[str] = None
    specs: Optional[Dict[str, str]] = None
    availability: Availability = Availability.IN_STOCK
    seller: Optional[str] = None

class ProductUpdate(BaseModel):
    """Product update model"""
    price: Optional[float] = None
    rating: Optional[float] = None
    availability: Optional[Availability] = None
    specs: Optional[Dict[str, str]] = None

class ProductResponse(ProductCreate):
    """Product response model"""
    id: str = Field(..., alias="_id")
    extractedAt: datetime
    createdAt: datetime
    updatedAt: datetime
    
    class Config:
        populate_by_name = True

class ProductSearchQuery(BaseModel):
    """Product search query model"""
    query: str
    platform: Optional[Platform] = None
    minPrice: Optional[float] = None
    maxPrice: Optional[float] = None
    minRating: Optional[float] = None
    category: Optional[str] = None
    limit: int = Field(default=10, le=100)
    skip: int = Field(default=0, ge=0)
