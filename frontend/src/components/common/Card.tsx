import { Card as MuiCard, CardContent, CardProps } from '@mui/material'

interface CardPropsCustom extends CardProps {
  children: React.ReactNode
}

export const Card: React.FC<CardPropsCustom> = ({ children, ...props }) => {
  return (
    <MuiCard {...props}>
      <CardContent>{children}</CardContent>
    </MuiCard>
  )
}

export default Card

