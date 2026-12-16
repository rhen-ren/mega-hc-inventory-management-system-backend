from pydantic import BaseModel


class DashboardSummary(BaseModel):
    medicine_vaccine_units: int
    medical_supplies_units: int
    office_supplies_units: int
    furniture_device_equipment: int
    users: int
    in_last_30_days: int
    out_last_30_days: int
    batches_in_stock: int
    batches_expiring_90_days: int
    expired_batches: int
    units_at_risk: int
    depleted_batches: int
    total_assets: int
    asset_batches_received: int
    assets_needing_replacement: int
    assets_good_condition: int
    super_admin_users: int
    inventory_personnel_users: int
    disabled_accounts: int
