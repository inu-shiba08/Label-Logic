import os

def _load_env_file():
    """Fallback .env file reader if python-dotenv is not installed."""
    env_path = os.path.join(os.path.dirname(__file__), '.env')
    if os.path.exists(env_path):
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    if '=' in line:
                        k, v = line.split('=', 1)
                        k = k.strip()
                        v = v.strip().strip("'\"")
                        if k and k not in os.environ:
                            os.environ[k] = v
        except Exception:
            pass

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None

if load_dotenv:
    load_dotenv(override=True)
else:
    _load_env_file()


def _normalize_nvidia_base_url(raw_url: str) -> str:
    """Normalize known-invalid NVIDIA base URL variants to chat API base."""
    default_url = "https://integrate.api.nvidia.com/v1"
    value = (raw_url or "").strip()
    if not value:
        return default_url

    lowered = value.lower()
    if "api.nvcf.nvidia.com" in lowered or "/functions/" in lowered:
        return default_url

    return value.rstrip("/")

# NVIDIA API Configuration
raw_key = os.getenv("NVIDIA_API_KEY", "").strip()
if raw_key.lower().startswith("bearer "):
    NVIDIA_API_KEY = raw_key[7:].strip()
else:
    NVIDIA_API_KEY = raw_key

NVIDIA_BASE_URL = os.getenv(
    "NVIDIA_BASE_URL", 
    "https://integrate.api.nvidia.com/v1"
)
NVIDIA_BASE_URL = _normalize_nvidia_base_url(NVIDIA_BASE_URL)

_raw_default_model = os.getenv("DEFAULT_MODEL", "meta/llama-3.1-8b-instruct")
if any(bad in _raw_default_model for bad in ("z-ai", "glm", "llama-3.3")):
    DEFAULT_MODEL = "meta/llama-3.1-8b-instruct"
else:
    DEFAULT_MODEL = _raw_default_model


_raw_vision_model = os.getenv("VISION_MODEL", "meta/llama-3.2-11b-vision-instruct")
if "nemotron-nano" in _raw_vision_model:
    VISION_MODEL = "meta/llama-3.2-11b-vision-instruct"
else:
    VISION_MODEL = _raw_vision_model


# App Configuration
PORT = int(os.getenv("PORT", 5000))
DEBUG = os.getenv("DEBUG", "False").lower() in ("true", "1", "t")

# Image Search API Configuration
GOOGLE_SEARCH_API_KEY = os.getenv("GOOGLE_SEARCH_API_KEY", "").strip()
GOOGLE_CX = os.getenv("GOOGLE_CX", "").strip()
SERPER_API_KEY = os.getenv("SERPER_API_KEY", "").strip()

