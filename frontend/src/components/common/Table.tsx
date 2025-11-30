import React from 'react'
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableProps,
} from '@mui/material'

interface Column {
  id: string
  label: string
  minWidth?: number
}

interface TablePropsCustom extends Omit<TableProps, 'children'> {
  columns: Column[]
  rows: Record<string, string | number | React.ReactNode>[]
  onRowClick?: (row: Record<string, string | number | React.ReactNode>) => void
  renderCell?: (column: Column, row: Record<string, string | number | React.ReactNode>) => React.ReactNode | null
}

export const Table: React.FC<TablePropsCustom> = ({ columns, rows, onRowClick, renderCell, ...props }) => {
  return (
    <TableContainer component={Paper}>
      <MuiTable {...props}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.id} style={{ minWidth: column.minWidth }}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              hover
              key={index}
              onClick={() => onRowClick?.(row)}
              sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {columns.map((column) => {
                // Se renderCell for fornecido, usa ele
                if (renderCell) {
                  const customCell = renderCell(column, row)
                  if (customCell !== null) {
                    return <TableCell key={column.id}>{customCell}</TableCell>
                  }
                }
                
                const cellValue = row[column.id]
                if (React.isValidElement(cellValue)) {
                  return <TableCell key={column.id}>{cellValue}</TableCell>
                }
                return <TableCell key={column.id}>{String(cellValue ?? '')}</TableCell>
              })}
            </TableRow>
          ))}
        </TableBody>
      </MuiTable>
    </TableContainer>
  )
}

export default Table

