import re
from difflib import get_close_matches
from dataclasses import dataclass, asdict
from typing import Dict, List


HINGLISH_MARKERS = {
    "hai", "tha", "thi", "the", "nahi", "nhi", "kya", "kar", "karo", "bheja",
    "aaya", "aayi", "phata", "phataa", "kharab", "kharaab", "chota", "chhota",
    "bada", "galat", "dabba", "khali", "kapda", "silai", "rang", "nikal",
    "kuch", "aur", "liye", "mera", "meri", "bahut", "bohot", "bilkul",
    "bekar", "sahi", "pehn", "pehna", "shaadi", "kamar", "lambai", "alag",
    "toot", "tuta", "toota", "daag", "ched", "patthar", "sabun",
}

QUALITY_TERMS = {
    "damaged", "damage", "defect", "defective", "torn", "tear", "ripped",
    "broken", "stain", "stained", "stitching", "stitch", "faded", "fade",
    "hole", "zip", "zipper", "button", "missing", "unusable", "poor quality",
    "bad quality", "cheap", "phata", "phataa", "fata", "kharab", "kharaab",
    "silai", "daag", "ched", "toota", "tuta", "rang nikal", "bekar", "ganda",
}

FIT_TERMS = {
    "size", "fit", "fitting", "tight", "loose", "small", "smaller", "large",
    "larger", "bigger", "short", "long", "waist", "chest", "shoulder",
    "sleeve", "sleeves", "length", "shrink", "shrunk", "chota", "chhota",
    "bada", "badi", "kamar", "lambai", "tight hai", "loose hai", "size issue",
    "size chart", "does not fit", "doesn't fit", "not fitting", "too tight",
    "too loose", "runs small", "runs large",
}

WRONG_ITEM_TERMS = {
    "wrong", "wrong item", "wrong product", "wrong size", "wrong colour",
    "wrong color", "different", "mismatched", "not what i ordered",
    "ordered something else", "galat", "galat item", "galat product",
    "galat size", "alag", "alag rang", "kuch aur", "dusra", "doosra",
    "bhej diya", "sent wrong", "received wrong",
}

SUSPICIOUS_CLAIM_TERMS = {
    "empty box", "empty package", "nothing inside", "box khali", "khali dabba",
    "dabba khali", "stone", "brick", "patthar", "soap", "sabun",
    "function over", "event over", "wedding over", "shaadi", "party over",
    "already wore", "tag missing", "no tag",
}

TYPO_VOCAB = list(
    QUALITY_TERMS | FIT_TERMS | WRONG_ITEM_TERMS | {"empty", "khali", "dabba", "patthar", "sabun"}
)


@dataclass
class TextAnalysisResult:
    normalized_text: str
    detected_language: str
    word_count: int
    is_short_or_ambiguous: bool
    predicted_grievance: str
    quality_score: float
    fit_score: float
    wrong_item_score: float
    claim_risk_signal_score: float
    matched_quality_terms: List[str]
    matched_fit_terms: List[str]
    matched_wrong_item_terms: List[str]
    matched_claim_risk_terms: List[str]
    fit_direction: str  # runs_small | runs_large | general_fit | none
    detected_signals: List[str]

    def to_dict(self) -> Dict:
        return asdict(self)


def _normalize_and_correct(text: str) -> str:
    cleaned = text.lower().strip()
    cleaned = re.sub(r"[^a-z0-9\s']", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    tokens = cleaned.split()
    corrected = []
    for tok in tokens:
        if len(tok) >= 4 and tok not in TYPO_VOCAB and tok not in HINGLISH_MARKERS:
            matches = get_close_matches(tok, [t for t in TYPO_VOCAB if " " not in t], n=1, cutoff=0.84)
            if matches:
                corrected.append(matches[0])
                continue
        corrected.append(tok)
    return " ".join(corrected)


def _match_terms(norm_text: str, vocab: set) -> List[str]:
    tokens = set(norm_text.split())
    matched = []
    for term in sorted(vocab):
        if " " in term:
            if term in norm_text:
                matched.append(term)
        else:
            if term in tokens:
                matched.append(term)
    return matched


def analyze_return_text(reason_text: str) -> TextAnalysisResult:
    raw = (reason_text or "").strip()
    norm = _normalize_and_correct(raw)
    tokens = norm.split()
    word_count = len(tokens)

    hinglish_hits = [t for t in tokens if t in HINGLISH_MARKERS]
    if word_count == 0:
        detected_language = "Empty / Missing"
    elif len(hinglish_hits) >= 2 or (len(hinglish_hits) >= 1 and word_count <= 6):
        detected_language = "Hinglish / Transliterated Hindi"
    elif len(hinglish_hits) == 1:
        detected_language = "Mixed English-Hinglish"
    else:
        detected_language = "English"

    q_matches = _match_terms(norm, QUALITY_TERMS)
    f_matches = _match_terms(norm, FIT_TERMS)
    w_matches = _match_terms(norm, WRONG_ITEM_TERMS)
    c_matches = _match_terms(norm, SUSPICIOUS_CLAIM_TERMS)

    q_score = min(1.0, len(q_matches) * 0.42)
    f_score = min(1.0, len(f_matches) * 0.42)
    w_score = min(1.0, len(w_matches) * 0.48)
    c_score = min(1.0, len(c_matches) * 0.45)

    has_clear_signal = (len(q_matches) + len(f_matches) + len(w_matches) + len(c_matches)) > 0
    is_short_or_ambiguous = word_count < 4 or (not has_clear_signal and word_count < 10)

    # Determine fit direction if fit-related
    fit_direction = "none"
    if f_score > 0:
        if any(t in norm for t in ["tight", "small", "smaller", "chota", "chhota", "short"]):
            fit_direction = "runs_small"
        elif any(t in norm for t in ["loose", "large", "larger", "bigger", "bada", "badi", "long"]):
            fit_direction = "runs_large"
        else:
            fit_direction = "general_fit"

    # Determine predicted grievance
    scores = {
        "genuine_quality": q_score,
        "genuine_fit": f_score,
        "genuine_wrong_item": w_score,
    }
    best_cat, best_val = max(scores.items(), key=lambda x: x[1])

    if c_score >= 0.45 and best_val < 0.45:
        predicted_grievance = "high_scrutiny_claim"
    elif best_val >= 0.35:
        predicted_grievance = best_cat
    else:
        predicted_grievance = "unclear_or_other"

    detected_signals: List[str] = []
    if q_matches:
        detected_signals.append(f"Quality keywords detected: {', '.join(q_matches[:4])}")
    if f_matches:
        detected_signals.append(f"Fit/size keywords detected: {', '.join(f_matches[:4])}")
    if w_matches:
        detected_signals.append(f"Wrong-item keywords detected: {', '.join(w_matches[:4])}")
    if c_matches:
        detected_signals.append(f"High-scrutiny claim terms detected: {', '.join(c_matches[:4])}")
    if is_short_or_ambiguous:
        detected_signals.append("Short or ambiguous grievance description (requires careful handling)")
    if detected_language != "English":
        detected_signals.append(f"Non-English/code-mixed text normalized ({detected_language})")

    return TextAnalysisResult(
        normalized_text=norm,
        detected_language=detected_language,
        word_count=word_count,
        is_short_or_ambiguous=is_short_or_ambiguous,
        predicted_grievance=predicted_grievance,
        quality_score=round(q_score, 4),
        fit_score=round(f_score, 4),
        wrong_item_score=round(w_score, 4),
        claim_risk_signal_score=round(c_score, 4),
        matched_quality_terms=q_matches,
        matched_fit_terms=f_matches,
        matched_wrong_item_terms=w_matches,
        matched_claim_risk_terms=c_matches,
        fit_direction=fit_direction,
        detected_signals=detected_signals,
    )
