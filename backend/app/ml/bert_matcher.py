"""BERT-based Product Matching Engine"""

from sentence_transformers import SentenceTransformer, util
import numpy as np
from typing import List, Tuple, Dict
import logging

logger = logging.getLogger(__name__)

class BERTMatcher:
    """BERT-based semantic similarity for products"""
    
    def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2"):
        """
        Initialize BERT model
        """
        try:
            self.model = SentenceTransformer(model_name)
            logger.info(f"BERT model '{model_name}' loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load BERT model: {str(e)}")
            self.model = None
    
    def get_embedding(self, text: str) -> np.ndarray:
        """
        Get BERT embedding for text
        """
        if self.model is None:
            return np.zeros(384)  # Default embedding size
        
        try:
            embedding = self.model.encode(text, convert_to_tensor=False)
            return embedding
        except Exception as e:
            logger.error(f"Error getting embedding: {str(e)}")
            return np.zeros(384)
    
    def get_embeddings_batch(self, texts: List[str]) -> np.ndarray:
        """
        Get BERT embeddings for multiple texts
        """
        if self.model is None:
            return np.zeros((len(texts), 384))
        
        try:
            embeddings = self.model.encode(texts, convert_to_tensor=False)
            return embeddings
        except Exception as e:
            logger.error(f"Error getting batch embeddings: {str(e)}")
            return np.zeros((len(texts), 384))
    
    def semantic_similarity(
        self,
        product1: Dict,
        product2: Dict
    ) -> Tuple[float, float]:
        """
        Calculate semantic similarity between two products
        Returns: (similarity_score: 0-100, confidence: 0-1)
        """
        # Create product descriptors
        desc1 = f"{product1.get('productName', '')} {product1.get('description', '')} {product1.get('category', '')}"
        desc2 = f"{product2.get('productName', '')} {product2.get('description', '')} {product2.get('category', '')}"
        
        # Get embeddings
        emb1 = self.get_embedding(desc1)
        emb2 = self.get_embedding(desc2)
        
        # Calculate cosine similarity
        similarity_score = util.pytorch_cos_sim(emb1, emb2)[0][0].item()
        similarity_percent = similarity_score * 100
        
        # Confidence is the similarity score itself (0-1)
        confidence = float(similarity_score)
        
        return round(similarity_percent, 2), round(confidence, 3)
    
    def find_top_matches(
        self,
        query_product: Dict,
        candidate_products: List[Dict],
        top_k: int = 5,
        threshold: float = 0.5
    ) -> List[Dict]:
        """
        Find top matching products for a given query product
        """
        if not candidate_products:
            return []
        
        # Get query embedding
        query_desc = f"{query_product.get('productName', '')} {query_product.get('description', '')}"
        query_emb = self.get_embedding(query_desc)
        
        # Get candidate embeddings
        candidate_descs = [
            f"{p.get('productName', '')} {p.get('description', '')}"
            for p in candidate_products
        ]
        candidate_embs = self.get_embeddings_batch(candidate_descs)
        
        # Calculate similarities
        similarities = util.pytorch_cos_sim(query_emb, candidate_embs)[0]
        
        # Create results
        results = []
        for idx, similarity in enumerate(similarities):
            score = float(similarity)
            if score >= threshold:
                results.append({
                    "product": candidate_products[idx],
                    "similarity_score": round(score * 100, 2),
                    "confidence": round(score, 3)
                })
        
        # Sort by similarity and return top_k
        results.sort(key=lambda x: x['similarity_score'], reverse=True)
        return results[:top_k]
