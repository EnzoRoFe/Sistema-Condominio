import { TextField, TextFieldProps } from '@mui/material'
import React from 'react'

interface InputProps extends Omit<TextFieldProps, 'type'> {
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'file'
}

export const Input: React.FC<InputProps> = ({ type, ...props }) => {
  if (type === 'file') {
    const { onChange, ...restProps } = props
    return (
      <input
        type="file"
        onChange={onChange as React.ChangeEventHandler<HTMLInputElement>}
        style={{ width: '100%', marginTop: '16px', marginBottom: '8px' }}
        {...(restProps as any)}
      />
    )
  }
  return <TextField {...props} type={type} fullWidth />
}

export default Input

