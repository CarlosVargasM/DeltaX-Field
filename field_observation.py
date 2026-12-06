"""Validación local de observaciones de terreno sintéticas."""

from datetime import datetime
import re


def validate_observation(record: object) -> dict[str, str]:
    """Devuelve los errores por campo. Un diccionario vacío indica validez."""
    if not isinstance(record, dict):
        return {"record": "Debe ser un objeto."}

    errors = {}
    for field in ("producer_id", "crop"):
        value = record.get(field)
        if not isinstance(value, str) or not value.strip():
            errors[field] = "Debe ser un texto no vacío."

    for field, limit in (("latitude", 90), ("longitude", 180)):
        value = record.get(field)
        if type(value) not in (int, float) or not -limit <= value <= limit:
            errors[field] = f"Debe ser un número entre {-limit} y {limit}."

    observed_at = record.get("observed_at")
    if not _valid_timestamp(observed_at):
        errors["observed_at"] = "Debe ser una fecha y hora con zona horaria."

    return errors


def _valid_timestamp(value: object) -> bool:
    if not isinstance(value, str) or not re.fullmatch(
        r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}"
        r"(?:\.[0-9]{1,6})?(?:Z|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])",
        value,
    ):
        return False
    try:
        datetime.fromisoformat(value)
    except ValueError:
        return False
    return True
