import requests
from typing import Dict, Any, List, Optional
from app.utils.helpers import extract_wiki_title, clean_wiki_text

class WikipediaService:
    """Service to interact with the MediaWiki and Wikipedia REST APIs."""

    BASE_REST_URL = "https://en.wikipedia.org/api/rest_v1/page/summary/"
    BASE_ACTION_URL = "https://en.wikipedia.org/w/api.php"
    USER_AGENT = "WikipediaSimplifierAI/1.0 (contact: info@wikisimplifier.ai)"

    @classmethod
    def search_topics(cls, query: str, limit: int = 8) -> List[Dict[str, Any]]:
        """Searches Wikipedia for matching page titles."""
        clean_query = extract_wiki_title(query)
        params = {
            "action": "opensearch",
            "search": clean_query,
            "limit": limit,
            "namespace": 0,
            "format": "json"
        }
        headers = {"User-Agent": cls.USER_AGENT}
        
        try:
            res = requests.get(cls.BASE_ACTION_URL, params=params, headers=headers, timeout=8)
            res.raise_for_duration = res.raise_for_status()
            data = res.json()
            
            # Format: [query, [titles], [descriptions], [urls]]
            if len(data) >= 4:
                titles = data[1]
                descriptions = data[2]
                urls = data[3]
                
                results = []
                for i in range(len(titles)):
                    results.append({
                        "title": titles[i],
                        "snippet": descriptions[i] if i < len(descriptions) else "",
                        "url": urls[i] if i < len(urls) else f"https://en.wikipedia.org/wiki/{titles[i]}"
                    })
                return results
            return []
        except Exception as e:
            print(f"Error searching Wikipedia: {e}")
            return []

    @classmethod
    def fetch_article(cls, query_or_url: str) -> Dict[str, Any]:
        """Fetches full page summary, extract, and metadata for a given topic or URL."""
        title = extract_wiki_title(query_or_url)
        headers = {"User-Agent": cls.USER_AGENT}
        
        # 1. Fetch page REST summary
        formatted_title = title.replace(" ", "_")
        summary_url = f"{cls.BASE_REST_URL}{formatted_title}"
        
        summary_data = {}
        try:
            res = requests.get(summary_url, headers=headers, timeout=8)
            if res.status_code == 200:
                summary_data = res.json()
        except Exception as e:
            print(f"Error fetching REST summary for {title}: {e}")

        # 2. Fetch full text extract via MediaWiki Action API
        params = {
            "action": "query",
            "prop": "extracts|pageimages",
            "exintro": False,
            "explaintext": True,
            "titles": title,
            "piprop": "thumbnail",
            "pithumbsize": 500,
            "format": "json"
        }
        
        full_extract = ""
        thumbnail_url = summary_data.get("thumbnail", {}).get("source", "")
        canonical_url = summary_data.get("content_urls", {}).get("desktop", {}).get("page", f"https://en.wikipedia.org/wiki/{formatted_title}")
        resolved_title = summary_data.get("title", title)
        intro_summary = summary_data.get("extract", "")

        try:
            action_res = requests.get(cls.BASE_ACTION_URL, params=params, headers=headers, timeout=8)
            if action_res.status_code == 200:
                pages = action_res.json().get("query", {}).get("pages", {})
                for page_id, page_info in pages.items():
                    if page_id != "-1":
                        resolved_title = page_info.get("title", resolved_title)
                        full_extract = page_info.get("extract", "")
                        if not thumbnail_url and "thumbnail" in page_info:
                            thumbnail_url = page_info["thumbnail"].get("source", "")
        except Exception as e:
            print(f"Error fetching full extract for {title}: {e}")

        if not full_extract:
            full_extract = intro_summary or f"Information for {title} could not be fully retrieved."

        cleaned_full_text = clean_wiki_text(full_extract)
        cleaned_summary = clean_wiki_text(intro_summary) or cleaned_full_text[:500]

        return {
            "title": resolved_title,
            "wiki_url": canonical_url,
            "summary": cleaned_summary,
            "full_content": cleaned_full_text[:12000], # Cap text for AI context
            "thumbnail_url": thumbnail_url,
            "word_count": len(cleaned_full_text.split())
        }
