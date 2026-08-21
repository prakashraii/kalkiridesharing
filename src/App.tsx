import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from './layouts/DashboardLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { CustomersPage } from './pages/CustomersPage'
import { DriversPage } from './pages/DriversPage'
import { RidesPage } from './pages/RidesPage'
import { RentalsPage } from './pages/RentalsPage'
import { BookOrdersPage } from './pages/BookOrdersPage'
import { BooksPage } from './pages/BooksPage'
import { FoodOrdersPage } from './pages/FoodOrdersPage'
import { RestaurantsPage } from './pages/RestaurantsPage'
import { WalletPage } from './pages/WalletPage'
import { SettingsPage } from './pages/SettingsPage'
import { ComingSoonPage } from './pages/ComingSoonPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/users/customers" element={<CustomersPage />} />
        <Route path="/users/drivers" element={<DriversPage />} />
        <Route path="/rides" element={<RidesPage />} />
        <Route path="/rentals" element={<RentalsPage />} />
        <Route path="/food/orders" element={<FoodOrdersPage />} />
        <Route path="/restaurants" element={<RestaurantsPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/orders" element={<BookOrdersPage />} />
        <Route path="/finance/wallet" element={<WalletPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/coming-soon/:module" element={<ComingSoonPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
