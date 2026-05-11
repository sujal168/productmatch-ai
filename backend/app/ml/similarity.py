"""Similarity Calculation Engine"""

import numpy as np
from typing import Tuple, Dict
from difflib import SequenceMatcher
import Levenshtein
import logging

logger = logging.getLogger(__name__)

class SimilarityEngine:
    """Multiple similarity algorithms for product matching"""
    
    @staticmethod
    def levenshtein_similarity(str1: str, str2: str) -> float:
        """
        Calculate Levenshtein distance-based similarity (0-100)
        """
        str1_lower = str1.lower().strip()
        str2_lower = str2.lower().strip()
        
        distance = Levenshtein.distance(str1_lower, str2_lower)
        max_len = max(len(str1_lower), len(str2_lower))
        
        if max_len == 0:
            return 100.0
        
        similarity = ((max_len - distance) / max_len) * 100
        return round(similarity, 2)
    
    @staticmethod
    def sequence_matcher_similarity(str1: str, str2: str) -> float:
        """
        Calculate sequence matching similarity (0-100)
        """
        matcher = SequenceMatcher(None, str1.lower(), str2.lower())
        similarity = matcher.ratio() * 100
        return round(similarity, 2)
    
    @staticmethod
    def cosine_similarity(vec1: list[float], vec2: list[float]) -> float:
        """
        Calculate cosine similarity between two vectors (0-100)
        """
        if len(vec1) != len(vec2):
            return 0.0
        
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        magnitude1 = np.sqrt(sum(a ** 2 for a in vec1))
        magnitude2 = np.sqrt(sum(b ** 2 for b in vec2))
        
        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0
        
        similarity = (dot_product / (magnitude1 * magnitude2)) * 100
        return round(similarity, 2)
    
    @staticmethod
    def tfidf_similarity(doc1_tfidf: list[float], doc2_tfidf: list[float]) -> float:
        """
        Calculate TF-IDF based cosine similarity (0-100)
        """
        return SimilarityEngine.cosine_similarity(doc1_tfidf, doc2_tfidf)
    
    @staticmethod
    def combined_similarity(
        product1_name: str,
        product2_name: str,
        weights: Dict[str, float] = None
    ) -> Tuple[float, str]:
        """
        Calculate combined similarity score using multiple algorithms
        Returns: (similarity_score: 0-100, confidence: 'high'|'medium'|'low')
        """
        if weights is None:
            weights = {
                'levenshtein': 0.4,
                'sequence': 0.3,
                'jaccard': 0.3
            }
        
        # Calculate individual scores
        lev_score = SimilarityEngine.levenshtein_similarity(product1_name, product2_name)
        seq_score = SimilarityEngine.sequence_matcher_similarity(product1_name, product2_name)
        jac_score = SimilarityEngine.jaccard_similarity(product1_name, product2_name)
        
        # Weighted combination
        combined = (
            lev_score * weights['levenshtein'] +
            seq_score * weights['sequence'] +
            jac_score * weights['jaccard']
        )
        
        # Determine confidence level
        if combined >= 80:
            confidence = 'high'
        elif combined >= 60:
            confidence = 'medium'
        else:
            confidence = 'low'
        
        return round(combined, 2), confidence
    
    @staticmethod
    def jaccard_similarity(str1: str, str2: str) -> float:
        """
        Calculate Jaccard similarity between two strings (0-100)
        """
        set1 = set(str1.lower().split())
        set2 = set(str2.lower().split())
        
        if len(set1) == 0 and len(set2) == 0:
            return 100.0
        
        intersection = len(set1 & set2)
        union = len(set1 | set2)
        
        if union == 0:
            return 0.0
        
        similarity = (intersection / union) * 100
        return round(similarity, 2)
