from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from models import DeviceStatus


class DeviceBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    serial_number: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    status: DeviceStatus = DeviceStatus.AVAILABLE


class DeviceCreate(DeviceBase):
    pass


class DeviceUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    serial_number: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    status: DeviceStatus


class DeviceStatusUpdate(BaseModel):
    status: DeviceStatus


class DeviceOut(DeviceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
