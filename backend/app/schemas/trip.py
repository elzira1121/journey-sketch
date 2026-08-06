from __future__ import annotations

from datetime import date, datetime

from pydantic import BaseModel


class TripStopRead(BaseModel):
    id: int
    trip_id: int
    name: str
    latitude: float
    longitude: float
    day_number: int
    stop_order: int
    notes: str | None = None

    model_config = {"from_attributes": True}


class TripRead(BaseModel):
    id: int
    user_id: int
    title: str
    destination: str
    start_date: date
    days: int
    transport_mode: str
    created_at: datetime
    stops: list[TripStopRead] = []

    model_config = {"from_attributes": True}
