"""Add soft delete columns to documents

Revision ID: 002_soft_delete
Revises: 001_initial
Create Date: 2026-02-27 22:15:00.000000
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "002_soft_delete"
down_revision: str | None = "001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Add deleted column with default False
    op.add_column(
        "documents",
        sa.Column("deleted", sa.Boolean(), nullable=False, server_default=sa.text("false")),
    )
    # Add deleted_at column (nullable)
    op.add_column(
        "documents",
        sa.Column("deleted_at", sa.DateTime(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("documents", "deleted_at")
    op.drop_column("documents", "deleted")

