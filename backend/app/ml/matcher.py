"""Main Product Matching Logic"""

from typing import List, Dict, Tuple, Optional
from app.ml.preprocessing import TextPreprocessor
from app.ml.similarity import SimilarityEngine
from app.ml.bert_matcher import BERTMatcher
import logging

logger = logging.getLogger(__name__)

class ProductMatcher:
    """Main product matching engine combining multiple algorithms"""
    
    def __init__(self, use_bert: bool = True):
        """
        Initialize product matcher
        """
        self.preprocessor = TextPreprocessor()
        self.similarity_engine = SimilarityEngine()
        self.use_bert = use_bert
        
        if use_bert:
            try:
                self.bert_matcher = BERTMatcher()
            except Exception as e:
                logger.warning(f"BERT matcher initialization failed: {str(e)}. Using fallback methods.")
                self.bert_matcher = None
        else:
            self.bert_matcher = None
    
    def match_products(
        self,
        source_product: Dict,
        candidate_products: List[Dict],
        similarity_threshold: float = 0.6,
        use_bert_weight: float = 0.5
    ) -> Dict:
        """
        Find matching products with comprehensive scoring
        """
        if not candidate_products:
            return {
                "source_product": source_product,
                "matches": [],
                "best_match": None,
                "cheapest_option": None,
                "total_matches": 0
            }
        
        matches = []
        
        for candidate in candidate_products:
            match_score = self._calculate_match_score(
                source_product,
                candidate,
                use_bert_weight
            )
            
            if match_score['similarity'] >= (similarity_threshold * 100):
                matches.append({
                    "product": candidate,
                    "similarity_score": match_score['similarity'],
                    "confidence": match_score['confidence'],
                    "match_status": "matched" if match_score['similarity'] >= 75 else "partial"
                })
        
        # Sort by similarity
        matches.sort(key=lambda x: x['similarity_score'], reverse=True)
        
        # Find cheapest option
        cheapest = min(candidate_products, key=lambda x: x.get('price', float('inf')))
        cheapest_match = None
        
        if cheapest.get('price', 0) < source_product.get('price', float('inf')):
            cheapest_match = {
                "product": cheapest,
                "price_difference": source_product.get('price', 0) - cheapest.get('price', 0),
                "savings_percentage": (
                    (source_product.get('price', 0) - cheapest.get('price', 0)) /
                    source_product.get('price', 1) * 100
                ) if source_product.get('price', 0) > 0 else 0
            }
        
        return {
            "source_product": source_product,
            "matches": matches,
            "best_match": matches[0] if matches else None,
            "cheapest_option": cheapest_match,
            "total_matches": len(matches),
            "matching_algorithm": "combined_with_bert" if self.bert_matcher else "combined_traditional"
        }
    
    def _calculate_match_score(
        self,
        product1: Dict,
        product2: Dict,
        bert_weight: float = 0.5
    ) -> Dict[str, float]:
        """
        Calculate comprehensive match score
        """
        # Traditional similarity
        name_similarity, name_confidence = self.similarity_engine.combined_similarity(
            product1.get('productName', ''),
            product2.get('productName', '')
        )
        
        # Category similarity
        category_similarity = 0
        if product1.get('category') and product2.get('category'):
            category_similarity, _ = self.similarity_engine.combined_similarity(
                product1.get('category', ''),
                product2.get('category', '')
            )
        
        # BERT-based semantic similarity
        bert_similarity = 0
        bert_confidence = 0
        if self.bert_matcher:
            try:
                bert_similarity, bert_confidence = self.bert_matcher.semantic_similarity(
                    product1, product2
                )
            except Exception as e:
                logger.warning(f"BERT similarity calculation failed: {str(e)}")
        
        # Weighted combination
        if self.bert_matcher:
            combined_similarity = (
                name_similarity * 0.4 * (1 - bert_weight) +
                category_similarity * 0.2 * (1 - bert_weight) +
                bert_similarity * bert_weight
            )
            confidence = (
                (name_confidence + bert_confidence) / 2
                if bert_confidence > 0 else name_confidence
            )
        else:
            combined_similarity = name_similarity * 0.7 + category_similarity * 0.3
            confidence = name_confidence
        
        return {
            "similarity": round(combined_similarity, 2),
            "confidence": round(confidence, 3),
            "name_similarity": round(name_similarity, 2),
            "category_similarity": round(category_similarity, 2),
            "bert_similarity": round(bert_similarity, 2) if self.bert_matcher else 0
        }
    
    def validate_match(
        self,
        product1: Dict,
        product2: Dict,
        min_similarity: float = 65
    ) -> bool:
        """
        Validate if two products are a match
        """
        score = self._calculate_match_score(product1, product2)
        return score['similarity'] >= min_similarity
