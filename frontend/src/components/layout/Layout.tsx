import { Outlet } from 'react-router-dom'
import { Box } from '@mui/material'
import Header from './Header'
import Sidebar from './Sidebar'
import { useAppSelector } from '../../store/hooks'

const Layout: React.FC = () => {
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen)

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header />
      <Sidebar open={sidebarOpen} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          marginLeft: sidebarOpen ? '240px' : '64px',
          transition: 'margin-left 0.3s',
          marginTop: '64px',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}

export default Layout






