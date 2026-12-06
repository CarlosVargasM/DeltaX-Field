import unittest

from field_observation import validate_observation


OBSERVATION = {
    "producer_id": "productor-sintetico-01",
    "crop": "trigo",
    "latitude": -33.45,
    "longitude": -70.66,
    "observed_at": "2026-01-15T12:00:00Z",
}


class ObservationValidationTests(unittest.TestCase):
    def test_accepts_valid_record_with_extra_metadata(self):
        self.assertEqual(validate_observation(dict(OBSERVATION, notes="Prueba")), {})

    def test_accepts_coordinate_boundaries(self):
        for latitude, longitude in ((-90, -180), (90, 180)):
            with self.subTest(latitude=latitude, longitude=longitude):
                record = dict(OBSERVATION, latitude=latitude, longitude=longitude)
                self.assertEqual(validate_observation(record), {})

    def test_reports_all_missing_fields(self):
        self.assertEqual(set(validate_observation({})), set(OBSERVATION))

    def test_rejects_non_objects(self):
        for value in (None, [], "observación"):
            with self.subTest(value=value):
                self.assertEqual(set(validate_observation(value)), {"record"})

    def test_rejects_blank_or_non_text_fields(self):
        record = dict(OBSERVATION, producer_id="  ", crop=42)
        self.assertEqual(set(validate_observation(record)), {"producer_id", "crop"})

    def test_rejects_invalid_coordinates(self):
        for field, out_of_range in (("latitude", -90.01), ("longitude", 180.01)):
            for value in (out_of_range, True, "0", float("nan"), float("inf")):
                with self.subTest(field=field, value=value):
                    self.assertEqual(
                        set(validate_observation(dict(OBSERVATION, **{field: value}))),
                        {field},
                    )

    def test_accepts_explicit_offset_and_fractional_seconds(self):
        record = dict(OBSERVATION, observed_at="2026-01-15T12:00:00.25-03:00")
        self.assertEqual(validate_observation(record), {})

    def test_rejects_invalid_timestamps(self):
        for value in (
            "2026-02-30T12:00:00Z",
            "2026-01-15",
            "2026-01-15T12:00:00",
            "2026-01-15T12:00:00+01:60",
        ):
            with self.subTest(value=value):
                record = dict(OBSERVATION, observed_at=value)
                self.assertEqual(set(validate_observation(record)), {"observed_at"})
