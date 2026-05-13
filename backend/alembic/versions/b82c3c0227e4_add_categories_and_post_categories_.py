"""add categories and post_categories tables

Revision ID: b82c3c0227e4
Revises: d0d33e77f1d2
Create Date: 2026-05-12 13:57:59.287324

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b82c3c0227e4'
down_revision: Union[str, Sequence[str], None] = 'd0d33e77f1d2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
