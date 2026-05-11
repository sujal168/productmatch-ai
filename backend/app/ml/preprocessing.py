"""Text Preprocessing Module for ML Engine"""

import re
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer
import logging

logger = logging.getLogger(__name__)

# Download required NLTK data
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
except:
    logger.warning("Failed to download NLTK data")

class TextPreprocessor:
    """Text preprocessing for ML engine"""
    
    def __init__(self):
        self.stemmer = PorterStemmer()
        self.stop_words = set(stopwords.words('english'))
    
    def normalize(self, text: str) -> str:
        """
        Normalize text: lowercase, remove special characters
        """
        text = text.lower().strip()
        text = re.sub(r'[^a-z0-9\s]', '', text)
        text = re.sub(r'\s+', ' ', text)
        return text
    
    def tokenize(self, text: str) -> list[str]:
        """
        Tokenize text into words
        """
        normalized = self.normalize(text)
        tokens = word_tokenize(normalized)
        return tokens
    
    def remove_stopwords(self, tokens: list[str]) -> list[str]:
        """
        Remove stopwords from tokens
        """
        return [token for token in tokens if token not in self.stop_words]
    
    def stem(self, tokens: list[str]) -> list[str]:
        """
        Apply stemming to tokens
        """
        return [self.stemmer.stem(token) for token in tokens]
    
    def preprocess(self, text: str) -> list[str]:
        """
        Complete preprocessing pipeline
        """
        tokens = self.tokenize(text)
        tokens = self.remove_stopwords(tokens)
        tokens = self.stem(tokens)
        return tokens
    
    def extract_keywords(self, text: str, limit: int = 5) -> list[str]:
        """
        Extract keywords from text
        """
        tokens = self.preprocess(text)
        # Return top tokens (in order of appearance)
        return list(dict.fromkeys(tokens))[:limit]
