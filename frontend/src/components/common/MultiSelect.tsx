import { FormControl, InputLabel, Select as MuiSelect, MenuItem, FormHelperText, Chip, Box, SelectProps } from '@mui/material'
import React from 'react'

interface SelectOption {
  value: string | number
  label: string
}

interface MultiSelectPropsCustom extends Omit<SelectProps, 'children' | 'multiple'> {
  options: SelectOption[]
  helperText?: string
  error?: boolean
  multiple?: boolean
}

export const MultiSelect: React.FC<MultiSelectPropsCustom> = ({ 
  options, 
  label, 
  helperText, 
  error, 
  value = [],
  onChange,
  ...props 
}) => {
  const labelId = `multiselect-label-${label || 'select'}`
  
  return (
    <FormControl fullWidth margin="normal" error={error} sx={{ mb: 2 }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <MuiSelect
        {...props}
        multiple
        value={value}
        onChange={onChange}
        labelId={labelId}
        label={label}
        MenuProps={{
          PaperProps: {
            style: {
              maxHeight: 300,
              width: 'auto',
            },
          },
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left',
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
          disableScrollLock: true,
        }}
        sx={{
          '& .MuiSelect-select': {
            minHeight: '56px',
            display: 'flex',
            alignItems: 'center',
            paddingTop: '16px',
            paddingBottom: '16px',
          },
        }}
        renderValue={(selected) => {
          if ((selected as (string | number)[]).length === 0) {
            return <em style={{ color: '#999' }}>Nenhuma selecionada</em>
          }
          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 0.5, maxHeight: '48px', overflow: 'auto' }}>
              {(selected as (string | number)[]).map((val) => {
                const option = options.find((opt) => opt.value === val)
                return <Chip key={val} label={option?.label || val} size="small" />
              })}
            </Box>
          )
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </MuiSelect>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default MultiSelect

