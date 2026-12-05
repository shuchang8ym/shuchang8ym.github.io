# -*- coding: utf-8 -*-
from .procurement import ENTRIES as PROCUREMENT
from .logistics import ENTRIES as LOGISTICS
from .warehouse import ENTRIES as WAREHOUSE
from .customs import ENTRIES as CUSTOMS
from .trade import ENTRIES as TRADE
from .contract import ENTRIES as CONTRACT
from .email import ENTRIES as EMAIL
from .extra import ENTRIES as EXTRA
from .bulk import ENTRIES as BULK
from .supplement import supplement_entries


def curated_entries():
    return (
        PROCUREMENT
        + LOGISTICS
        + WAREHOUSE
        + CUSTOMS
        + TRADE
        + CONTRACT
        + EMAIL
        + EXTRA
        + BULK
    )


def all_entries():
    return curated_entries()