from datetime import datetime, timedelta

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from src.models.electronic_device_model import ElectronicDevice
from src.models.furniture_model import Furniture
from src.models.history_model import History
from src.models.medical_consumable_model import MedicalConsumable
from src.models.medical_equipment_model import MedicalEquipment
from src.models.medical_supplies_model import MedicalSupplies
from src.models.non_medical_consumable_model import NonMedicalConsumable
from src.models.office_supplies_model import OfficeSupplies
from src.models.role_model import Role
from src.models.user_model import User
from src.schemas.dashboard_schema import DashboardSummary


def _value(db: Session, statement) -> int:
    return int(db.execute(statement).scalar_one() or 0)


def _batch_ids(db: Session, statement) -> set[int]:
    return set(db.execute(statement).scalars().all())


def get_dashboard_summary(db: Session) -> DashboardSummary:
    now = datetime.now()
    ninety_days = now + timedelta(days=90)
    thirty_days_ago = now - timedelta(days=30)

    medicine_vaccine_units = _value(
        db,
        select(func.coalesce(func.sum(MedicalConsumable.quantity), 0)).where(
            or_(
                MedicalConsumable.medicine.has(),
                MedicalConsumable.vaccine.has(),
            )
        ),
    )
    medical_supplies_units = _value(
        db,
        select(func.coalesce(func.sum(MedicalConsumable.quantity), 0)).where(
            MedicalConsumable.medical_supplies.has()
        ),
    )
    office_supplies_units = _value(
        db,
        select(func.coalesce(func.sum(OfficeSupplies.quantity), 0)),
    )

    furniture_count = _value(db, select(func.count()).select_from(Furniture))
    equipment_count = _value(db, select(func.count()).select_from(MedicalEquipment))
    device_count = _value(db, select(func.count()).select_from(ElectronicDevice))
    asset_count = furniture_count + equipment_count + device_count

    asset_batch_ids = set()
    asset_batch_ids.update(
        _batch_ids(
            db,
            select(NonMedicalConsumable.batch_id)
            .join(NonMedicalConsumable.furnitures)
            .distinct(),
        )
    )
    asset_batch_ids.update(
        _batch_ids(
            db,
            select(NonMedicalConsumable.batch_id)
            .join(NonMedicalConsumable.medical_equipments)
            .distinct(),
        )
    )
    asset_batch_ids.update(
        _batch_ids(
            db,
            select(NonMedicalConsumable.batch_id)
            .join(NonMedicalConsumable.electronic_devices)
            .distinct(),
        )
    )

    stock_batch_ids = asset_batch_ids | _batch_ids(
        db,
        select(MedicalConsumable.batch_id)
        .where(MedicalConsumable.quantity > 0)
        .distinct(),
    )
    stock_batch_ids.update(
        _batch_ids(
            db,
            select(NonMedicalConsumable.batch_id)
            .join(NonMedicalConsumable.office_supplieses)
            .where(OfficeSupplies.quantity > 0)
            .distinct(),
        )
    )

    expiring_batches = _value(
        db,
        select(func.count(func.distinct(MedicalConsumable.batch_id))).where(
            MedicalConsumable.expiration_date >= now,
            MedicalConsumable.expiration_date <= ninety_days,
        ),
    )
    expired_batches = _value(
        db,
        select(func.count(func.distinct(MedicalConsumable.batch_id))).where(
            MedicalConsumable.expiration_date < now
        ),
    )
    units_at_risk = _value(
        db,
        select(func.coalesce(func.sum(MedicalConsumable.quantity), 0)).where(
            MedicalConsumable.expiration_date <= ninety_days
        ),
    )

    depleted_batch_ids = _batch_ids(
        db,
        select(MedicalConsumable.batch_id)
        .where(MedicalConsumable.quantity <= 0)
        .distinct(),
    )
    depleted_batch_ids.update(
        _batch_ids(
            db,
            select(NonMedicalConsumable.batch_id)
            .join(NonMedicalConsumable.office_supplieses)
            .where(OfficeSupplies.quantity <= 0)
            .distinct(),
        )
    )

    asset_models = (Furniture, MedicalEquipment, ElectronicDevice)
    needs_replacement = sum(
        _value(
            db,
            select(func.count()).select_from(model).where(
                func.lower(model.condition).in_(("poor", "damaged", "beyond repair"))
            ),
        )
        for model in asset_models
    )
    good_condition = sum(
        _value(
            db,
            select(func.count()).select_from(model).where(
                func.lower(model.condition).in_(("new", "like new", "good"))
            ),
        )
        for model in asset_models
    )

    role_counts = db.execute(
        select(func.lower(func.trim(Role.role)), func.count(User.user_id))
        .join(User, User.role_id == Role.role_id)
        .group_by(func.lower(func.trim(Role.role)))
    ).all()
    users_by_role = {role: int(count) for role, count in role_counts}

    return DashboardSummary(
        medicine_vaccine_units=medicine_vaccine_units,
        medical_supplies_units=medical_supplies_units,
        office_supplies_units=office_supplies_units,
        furniture_device_equipment=asset_count,
        users=_value(db, select(func.count()).select_from(User)),
        in_last_30_days=_value(
            db,
            select(func.coalesce(func.sum(History.quantity), 0)).where(
                History.time_stamp >= thirty_days_ago,
                func.lower(History.in_or_out) == "in",
            ),
        ),
        out_last_30_days=_value(
            db,
            select(func.coalesce(func.sum(History.quantity), 0)).where(
                History.time_stamp >= thirty_days_ago,
                func.lower(History.in_or_out) == "out",
            ),
        ),
        batches_in_stock=len(stock_batch_ids),
        batches_expiring_90_days=expiring_batches,
        expired_batches=expired_batches,
        units_at_risk=units_at_risk,
        depleted_batches=len(depleted_batch_ids),
        total_assets=asset_count,
        asset_batches_received=len(asset_batch_ids),
        assets_needing_replacement=needs_replacement,
        assets_good_condition=good_condition,
        super_admin_users=users_by_role.get("super admin", 0),
        inventory_personnel_users=users_by_role.get("inventory personnel", 0),
        disabled_accounts=users_by_role.get("inactive", 0),
    )
