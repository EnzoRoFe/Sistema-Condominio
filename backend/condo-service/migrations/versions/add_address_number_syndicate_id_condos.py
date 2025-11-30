"""add address_number and syndicate_id to condos

Revision ID: add_address_syndicate_condos
Revises: 4a649d46074b
Create Date: 2025-11-26 04:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_address_syndicate_condos'
down_revision = 'bebc06efa16b'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('condos', sa.Column('address_number', sa.String(length=20), nullable=True))
    op.add_column('condos', sa.Column('syndicate_id', sa.Integer(), nullable=True))
    op.create_index(op.f('ix_condos_syndicate_id'), 'condos', ['syndicate_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_condos_syndicate_id'), table_name='condos')
    op.drop_column('condos', 'syndicate_id')
    op.drop_column('condos', 'address_number')

