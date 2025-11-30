"""add user_id and status to units

Revision ID: add_user_status_units
Revises: 0fadf6dfcbbb
Create Date: 2025-11-26 04:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_user_status_units'
down_revision = '0fadf6dfcbbb'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('units', sa.Column('user_id', sa.Integer(), nullable=True))
    op.add_column('units', sa.Column('status', sa.String(length=20), nullable=False, server_default='ocupada'))
    op.create_index(op.f('ix_units_user_id'), 'units', ['user_id'], unique=False)
    op.create_index(op.f('ix_units_status'), 'units', ['status'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_units_status'), table_name='units')
    op.drop_index(op.f('ix_units_user_id'), table_name='units')
    op.drop_column('units', 'status')
    op.drop_column('units', 'user_id')



