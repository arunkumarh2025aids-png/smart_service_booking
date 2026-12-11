import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import Services from './pages/public/Services';
import ServiceDetails from './pages/public/ServiceDetails';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import About from './pages/public/About';
import Contact from './pages/public/Contact';

// Customer Pages
import CustomerOverview from './pages/customer/CustomerOverview';
import MyBookings from './pages/customer/MyBookings';
import BookService from './pages/customer/BookService';
import AIAssistant from './pages/customer/AIAssistant';
import Notifications from './pages/customer/Notifications';
import Profile from './pages/customer/Profile';
import BookingDetails from './pages/customer/BookingDetails';

// Provider Pages
import ProviderOverview from './pages/provider/ProviderOverview';
import AssignedJobs from './pages/provider/AssignedJobs';
import ProviderSchedule from './pages/provider/ProviderSchedule';
import ProviderServices from './pages/provider/ProviderServices';
import CompletedJobs from './pages/provider/CompletedJobs';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import AdminServices from './pages/admin/AdminServices';
import AdminCategories from './pages/admin/AdminCategories';
import AdminUsers from './pages/admin/AdminUsers';
import AdminBookings from './pages/admin/AdminBookings';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Layout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:id" element={<ServiceDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/ai-assistant" element={<AIAssistant />} />
            </Route>

            {/* Customer Dashboard */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<CustomerOverview />} />
              <Route path="bookings" element={<MyBookings />} />
              <Route path="bookings/:id" element={<BookingDetails backTo="/customer/bookings" />} />
              <Route path="book" element={<BookService />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Provider Dashboard */}
            <Route
              path="/provider"
              element={
                <ProtectedRoute allowedRoles={['provider', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<ProviderOverview />} />
              <Route path="jobs" element={<AssignedJobs />} />
              <Route path="bookings/:id" element={<BookingDetails backTo="/provider/jobs" />} />
              <Route path="schedule" element={<ProviderSchedule />} />
              <Route path="services" element={<ProviderServices />} />
              <Route path="completed" element={<CompletedJobs />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverview />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="bookings/:id" element={<BookingDetails backTo="/admin/bookings" />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster position="top-right" />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
