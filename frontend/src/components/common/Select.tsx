import { FormControl, InputLabel, Select as MuiSelect, MenuItem, FormHelperText, SelectProps } from '@mui/material'
import React from 'react'

interface SelectOption {
  value: string | number
  label: string
}

interface SelectPropsCustom extends Omit<SelectProps, 'children'> {
  options: SelectOption[]
  helperText?: string
  error?: boolean
}

export const Select: React.FC<SelectPropsCustom> = ({ options, label, helperText, error, ...props }) => {
  return (
    <FormControl fullWidth margin="normal" error={error}>
      {label && <InputLabel>{label}</InputLabel>}
      <MuiSelect {...props} label={label}>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value === '' ? '' : option.value}>
            {option.label}
          </MenuItem>
        ))}
      </MuiSelect>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default Select


