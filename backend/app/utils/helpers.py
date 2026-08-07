import re
from urllib.parse import unquote, urlparse

def extract_wiki_title(query_or_url: str) -> str:
    """
    Extracts Wikipedia page title from a raw search query or a full Wikipedia URL.
    Examples:
        - "https://en.wikipedia.org/wiki/Quantum_computing" -> "Quantum computing"
        - "Quantum computing" -> "Quantum computing"
    """
    query_or_url = query_or_url.strip()
    
    if "wikipedia.org/wiki/" in query_or_url:
        parsed = urlparse(query_or_url)
        path_parts = parsed.path.split("/wiki/")
        if len(path_parts) > 1:
            title_part = path_parts[1].split("#")[0].split("?")[0]
            decoded_title = unquote(title_part).replace("_", " ")
            return decoded_title
            
    # Clean up standard query strings
    cleaned = re.sub(r'[^\w\s\-\.\(\)]', '', query_or_url)
    return cleaned.strip()

def clean_wiki_text(text: str) -> str:
    """Removes Wikipedia citation references like [1], [ citation needed ], etc."""
    cleaned = re.sub(r'\[\d+\]', '', text)
    cleaned = re.sub(r'\[citation needed\]', '', cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r'\s+', ' ', cleaned)
    return cleaned.strip()
