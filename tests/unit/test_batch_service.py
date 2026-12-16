import pytest
from types import SimpleNamespace
from unittest.mock import MagicMock
from src.services import batch_service

def test_get_batches():
    db = MagicMock()

    data = [
        SimpleNamespace(batch_id = 1, supplier_id = 1, history_id = 1, is_medical_consumable = True),
        SimpleNamespace(batch_id = 2, supplier_id = 2, history_id = 1, is_medical_consumable = True)
    ]

    db.execute.return_value.scalars.return_value.all.return_value = data

    result = batch_service.get_batches(db)

    assert len(result) == 2
    assert result[0].batch_id == 1
    assert result[0].supplier_id == 1
    assert result[0].is_medical_consumable == True

    assert result[1].batch_id == 2
    assert result[1].supplier_id == 2
    assert result[1].supplier_id == 2
    assert result[1].is_medical_consumable == True

def test_get_batch():
    db = MagicMock()

    data = SimpleNamespace(batch_id = 1, supplier_id = 1, is_medical_consumable = True)

    db.get.return_value = data

    result = batch_service.get_batch(data.batch_id, db)

    assert result.batch_id == 1
    assert result.supplier_id == 1
    assert result.is_medical_consumable == True

def test_create_batch():
    db = MagicMock()

    data = SimpleNamespace(supplier_id = 1, is_medical_consumable = True)

    db.refresh.side_effect = lambda batch: setattr(batch, "batch_id", 1)

    result = batch_service.create_batch(data, db)

    assert result.batch_id == 1
    assert result.supplier_id == 1
    assert result.is_medical_consumable == True