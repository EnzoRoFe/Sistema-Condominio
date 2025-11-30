"""add phone to users

Revision ID: add_phone_users
Revises: 67a8645206fd
Create Date: 2025-11-26 04:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_phone_users'
down_revision = '67a8645206fd'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('users', sa.Column('phone', sa.String(length=20), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'phone')



