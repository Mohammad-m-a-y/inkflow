"""add comments table

Revision ID: 94411242dabb
Revises: 9e63c7807c3d
Create Date: 2026-04-19 12:11:04.130310

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '94411242dabb'
down_revision: Union[str, Sequence[str], None] = '9e63c7807c3d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
