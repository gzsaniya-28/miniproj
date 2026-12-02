"""
IndiaCRS — Laya Indic Classification Service
──────────────────────────────────────────────
Centralized, thread-safe, async-compatible wrapper around LatentAILabs/laya-indic (THX-01).
Loads the ~322M parameter model once and reuses it across all FastAPI requests
without blocking the main asyncio event loop.
"""
import asyncio
import logging
import threading
from typing import Any

logger = logging.getLogger("indiacrs.laya")

LAYA_MODEL_ID = "LatentAILabs/laya-indic"

VALID_PRIMARY_DOMAINS: tuple[str, ...] = (
    "Core Infrastructure & Public Works",
    "Emergency, Safety & Accountability",
    "Sanitation, Environment & Parks",
    "Social Infrastructure & Public Health",
    "Transportation & Traffic",
    "Urban Planning & Real Estate",
)

# Centralized multilingual civic classification schema for Laya Indic
CLASSIFICATION_SCHEMA: dict[str, Any] = {
    "domain": {
        "type": "choice",
        "instructions": (
            "Classify this Bengaluru/Karnataka civic complaint into the single most "
            "appropriate primary domain based on its full meaning and civic impact. "
            "The complaint may be written in English, Kannada, Hindi, or mixed Indian languages."
        ),
        "criteria": {
            "Core Infrastructure & Public Works": (
                "Drinking water supply, water pipeline leaks, road damage, potholes, "
                "footpaths, streetlights, electrical poles, and core municipal works."
            ),
            "Emergency, Safety & Accountability": (
                "Immediate public safety hazards, fire risks, live electric shock hazards, "
                "building collapse danger, severe flooding emergencies, and civic corruption."
            ),
            "Sanitation, Environment & Parks": (
                "Dirty streets, unclean roads, littering, garbage accumulation, waste collection, "
                "overflowing bins, sewage/drainage overflow, mosquito/pest control, "
                "air/noise pollution, and public parks maintenance."
            ),
            "Social Infrastructure & Public Health": (
                "Government hospitals, clinics, public health services, food hygiene, "
                "anganwadi centres, and government school infrastructure."
            ),
            "Transportation & Traffic": (
                "Traffic signal malfunctions, vehicle traffic congestion, illegal parking, "
                "and BMTC/BMRCL public transport operations."
            ),
            "Urban Planning & Real Estate": (
                "Illegal construction, unauthorized building deviations, land-use zoning "
                "violations, unsafe structures, and public land encroachment."
            ),
        },
    }
}


class LayaClassificationError(RuntimeError):
    """Raised when Laya Indic fails to load, times out, or returns invalid output."""


_MODEL_LOCK = threading.Lock()
_LAYA_AGENT: Any = None
_LOAD_ERROR: str | None = None


def _get_laya_agent_sync() -> Any:
    """Thread-safe lazy singleton loader for LatentAILabs/laya-indic."""
    global _LAYA_AGENT, _LOAD_ERROR
    if _LAYA_AGENT is not None:
        return _LAYA_AGENT

    with _MODEL_LOCK:
        if _LAYA_AGENT is not None:
            return _LAYA_AGENT
        try:
            import thx01

            logger.info("[LayaClassifier] Loading model '%s'...", LAYA_MODEL_ID)
            print(f"[LayaClassifier] Loading model '{LAYA_MODEL_ID}'...")
            _LAYA_AGENT = thx01.load(LAYA_MODEL_ID)
            _LOAD_ERROR = None
            logger.info("[LayaClassifier] Model loaded successfully.")
            print("[LayaClassifier] Model loaded successfully.")
            return _LAYA_AGENT
        except Exception as exc:
            _LOAD_ERROR = f"{type(exc).__name__}: {exc}"
            logger.error("[LayaClassifier] Failed to load model: %s", _LOAD_ERROR)
            raise LayaClassificationError(f"Failed to load Laya Indic model: {_LOAD_ERROR}") from exc


def _run_inference_sync(text: str) -> dict[str, Any]:
    """Blocking inference call executed inside a worker thread."""
    agent = _get_laya_agent_sync()
    result = agent.system_one(text, CLASSIFICATION_SCHEMA)
    if not isinstance(result, dict):
        raise LayaClassificationError("Unexpected non-dict output from Laya Indic.")

    answers = result.get("answers")
    if not isinstance(answers, dict) or "domain" not in answers:
        raise LayaClassificationError("Missing 'answers.domain' in Laya Indic output.")

    domain_answer = answers["domain"]
    if not isinstance(domain_answer, dict):
        raise LayaClassificationError("Invalid 'answers.domain' structure from Laya Indic.")

    predicted_domain = domain_answer.get("choice")
    if predicted_domain not in VALID_PRIMARY_DOMAINS:
        raise LayaClassificationError(
            f"Predicted domain '{predicted_domain}' is not in the 6 supported domains."
        )

    raw_confidence = domain_answer.get("confidence", 0.0)
    try:
        confidence = max(0.0, min(1.0, float(raw_confidence)))
    except (TypeError, ValueError):
        confidence = 0.0

    raw_probs = domain_answer.get("probabilities") or {}
    probabilities = {}
    if isinstance(raw_probs, dict):
        for k, v in raw_probs.items():
            try:
                probabilities[str(k)] = round(float(v), 4)
            except (TypeError, ValueError):
                continue

    return {
        "model": "laya-indic",
        "domain": predicted_domain,
        "confidence": round(confidence, 4),
        "probabilities": probabilities,
        "status": "success",
    }


async def preload_laya_model() -> bool:
    """
    Preloads Laya Indic on FastAPI startup in a background thread so the first
    request does not incur model initialization latency.
    Returns True if loaded, False if loading failed (logged without crashing startup).
    """
    try:
        await asyncio.to_thread(_get_laya_agent_sync)
        return True
    except Exception as exc:
        logger.warning("[LayaClassifier] Startup preload failed: %s", exc)
        print(f"[LayaClassifier] Startup preload warning: {exc}")
        return False


async def classify_complaint_with_laya(text: str, timeout_seconds: float = 25.0) -> dict[str, Any]:
    """
    Asynchronously classifies multilingual civic complaint text using Laya Indic.
    Runs blocking model inference in a thread pool with timeout protection.
    """
    if not isinstance(text, str) or not text.strip():
        raise LayaClassificationError("Complaint text must be a non-empty string.")

    cleaned_text = text.strip()
    try:
        return await asyncio.wait_for(
            asyncio.to_thread(_run_inference_sync, cleaned_text),
            timeout=timeout_seconds,
        )
    except asyncio.TimeoutError as exc:
        logger.error("[LayaClassifier] Inference timed out after %.1fs.", timeout_seconds)
        raise LayaClassificationError(
            f"Laya Indic classification timed out after {timeout_seconds:.0f}s."
        ) from exc
    except LayaClassificationError:
        raise
    except Exception as exc:
        logger.error("[LayaClassifier] Inference error: %s", type(exc).__name__)
        raise LayaClassificationError(
            f"Laya Indic inference error ({type(exc).__name__}): {exc}"
        ) from exc
