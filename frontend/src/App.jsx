import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public & Shared Pages
import Home from './pages/Home';
import About from './pages/shared/About';
import FAQ from './pages/shared/FAQ';
import Contact from './pages/shared/Contact';
import Pricing from './pages/shared/Pricing';
import HowItWorks from './pages/shared/HowItWorks';
import InspirationGallery from './pages/shared/Inspiration';
import EditProfile from './pages/shared/EditProfile';
import Notifications from './pages/shared/Notifications';
import DigitalInvitationPublic from './pages/shared/DigitalInvitationPublic';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyOtp from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Public Search Pages
import HallsList from './pages/public/HallsList';
import HallDetails from './pages/public/HallDetails';
import CateringPackages from './pages/public/CateringPackages';
import DecorationPackages from './pages/public/DecorationPackages';
import VendorsList from './pages/public/VendorsList';
import VendorDetails from './pages/public/VendorDetails';

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard';
import CustomerEvents from './pages/customer/Events';
import CustomerInvitations from './pages/customer/Invitations';
import CustomerInvitationForm from './pages/customer/InvitationForm';
import CateringCustomizer from './pages/customer/CateringCustomizer';
import VenueRecommendations from './pages/customer/Recommendations';
import BookingPayment from './pages/customer/Payment';
import EditBooking from './pages/customer/EditBooking';
import EditBookingPayment from './pages/customer/EditBookingPayment';

// Owner Pages
import OwnerDashboard from './pages/owner/Dashboard';
import OwnerAddHall from './pages/owner/AddHall';
import OwnerMyHalls from './pages/owner/MyHalls';

// Vendor Pages
import VendorDashboard from './pages/vendor/Dashboard';
import VendorSetupProfile from './pages/vendor/SetupProfile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminCustomers from './pages/admin/Customers';
import AdminOwners from './pages/admin/Owners';
import AdminApproveHalls from './pages/admin/ApproveHalls';
import AdminManageHalls from './pages/admin/ManageHalls';
import AdminManageVendors from './pages/admin/ManageVendors';
import AdminBookings from './pages/admin/Bookings';
import AdminCaterings from './pages/admin/Caterings';
import AdminDecorations from './pages/admin/Decorations';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col" style={{ minHeight: '100vh' }}>
          <Navbar />
          <div style={{ flex: 1 }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/inspiration" element={<InspirationGallery />} />
              <Route path="/invitation/:id" element={<DigitalInvitationPublic />} />

              {/* Public Search Routes */}
              <Route path="/halls" element={<HallsList />} />
              <Route path="/hall/:id" element={<HallDetails />} />
              <Route path="/catering" element={<CateringPackages />} />
              <Route path="/decoration" element={<DecorationPackages />} />
              <Route path="/vendors" element={<VendorsList />} />
              <Route path="/vendor/:id" element={<VendorDetails />} />
              <Route path="/recommendations" element={<VenueRecommendations />} />

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-otp" element={<VerifyOtp />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Shared Routes */}
              <Route path="/profile" element={
                <ProtectedRoute allowedRoles={['admin', 'owner', 'customer', 'vendor']}>
                  <EditProfile />
                </ProtectedRoute>
              } />
              <Route path="/customer/notifications" element={
                <ProtectedRoute allowedRoles={['admin', 'owner', 'customer', 'vendor']}>
                  <Notifications />
                </ProtectedRoute>
              } />

              {/* Customer Private Routes */}
              <Route path="/customer/dashboard" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/customer/catering-customizer" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CateringCustomizer />
                </ProtectedRoute>
              } />
              <Route path="/customer/recommendations" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <VenueRecommendations />
                </ProtectedRoute>
              } />
              <Route path="/customer/events" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerEvents />
                </ProtectedRoute>
              } />
              <Route path="/customer/invitations" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerInvitations />
                </ProtectedRoute>
              } />
              <Route path="/customer/invitations/create" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerInvitationForm />
                </ProtectedRoute>
              } />
              <Route path="/customer/payment/:bookingId" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <BookingPayment />
                </ProtectedRoute>
              } />
              <Route path="/customer/edit-booking/:bookingId" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <EditBooking />
                </ProtectedRoute>
              } />
              <Route path="/customer/edit-booking-payment/:bookingId" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <EditBookingPayment />
                </ProtectedRoute>
              } />

              {/* Owner Private Routes */}
              <Route path="/owner/dashboard" element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <OwnerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/owner/add-hall" element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <OwnerAddHall />
                </ProtectedRoute>
              } />
              <Route path="/owner/my-halls" element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <OwnerMyHalls />
                </ProtectedRoute>
              } />

              {/* Vendor Private Routes */}
              <Route path="/vendor/dashboard" element={
                <ProtectedRoute allowedRoles={['vendor']}>
                  <VendorDashboard />
                </ProtectedRoute>
              } />
              <Route path="/vendor/setup-profile" element={
                <ProtectedRoute allowedRoles={['vendor']}>
                  <VendorSetupProfile />
                </ProtectedRoute>
              } />

              {/* Admin Private Routes */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/customers" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCustomers />
                </ProtectedRoute>
              } />
              <Route path="/admin/hall-owners" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminOwners />
                </ProtectedRoute>
              } />
              <Route path="/admin/approve-halls" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminApproveHalls />
                </ProtectedRoute>
              } />
              <Route path="/admin/manage-halls" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminManageHalls />
                </ProtectedRoute>
              } />
              <Route path="/admin/manage-vendors" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminManageVendors />
                </ProtectedRoute>
              } />
              <Route path="/admin/bookings" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminBookings />
                </ProtectedRoute>
              } />
              <Route path="/admin/caterings" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCaterings />
                </ProtectedRoute>
              } />
              <Route path="/admin/decorations" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDecorations />
                </ProtectedRoute>
              } />

              {/* Redirects */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
