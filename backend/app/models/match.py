"""Match Data Models"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class MatchStatus(str, Enum):
    """Match status"""
    MATCHED = "matched"
    NOT_MATCHED = "not_matched"
    PARTIAL = "partial"

class MatchedProductInfo(BaseModel):
    """Matched product information"""
    productId: str = Field(..., alias="_id")
    productName: str
    price: float
    rating: float
    platform: str
    imageUrl: Optional[str]
    similarityScore: float = Field(ge=0, le=100)
    confidence: float = Field(ge=0, le=1)
    matchStatus: MatchStatus
    
    class Config:
        populate_by_name = True

class CheapestOption(BaseModel):
    """Cheapest product option"""
    productId: str = Field(..., alias="_id")
    productName: str
    price: float
    platform: str
    priceDifference: float
    savingsPercentage: float
    
    class Config:
        populate_by_name = True

class MatchRequest(BaseModel):
    """Match request model"""
    sourceProductId: str
    targetPlatform: Optional[str] = None
    similarityThreshold: float = Field(default=0.6, ge=0, le=1)

class MatchResponse(BaseModel):
    """Match response model"""
    id: str = Field(..., alias="_id")
    userId: str
    sourceProduct: str
    matchedProducts: List[MatchedProductInfo]
    bestMatch: Optional[MatchedProductInfo] = None
    cheapestOption: Optional[CheapestOption] = None
    totalMatches: int
    matchingAlgorithm: str
    confidence: float
    createdAt: datetime
    
    class Config:
        populate_by_name = True
