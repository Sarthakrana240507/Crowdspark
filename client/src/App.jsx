import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HomePage from "./pages/HomePage";
import Explore from "./pages/Explore";
import CreateCampaign from "./pages/CreateCampaign";
import CampaignDetail from "./pages/CampaignDetail";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AdminDashboard from "./pages/AdminDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import BackerDashboard from "./pages/BackerDashboard";
import CampaignModeration from "./admin/CampaignModeration";
import MockPaymentPage from "./pages/MockPaymentPage";
import ThankYouPage from "./pages/ThankYouPage";
import ContactPage from "./pages/ContactPage";
import Navbar from "./components/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";


const NotFound = () => (
  <div className="p-6 text-center">
    <h2 className="text-3xl font-bold text-gray-600">404</h2>
    <p className="text-lg text-gray-500">Page Not Found</p>
  </div>
);

const Dashboard = ({ role }) => {
  switch (role) {
    case "admin":
      return <AdminDashboard />;
    case "owner":
      return <OwnerDashboard />;
    case "backer":
      return <BackerDashboard />;
    default:
      return <h2 className="p-6 text-red-600">❌ Unknown role: {role}</h2>;
  }
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/campaigns/:id" element={<CampaignDetail />} />
     <Route path="/mock-payment" element={<MockPaymentPage />} />
   <Route path="/thankyou" element={<ThankYouPage />} />

      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
      <Route
        path="/create"
        element={
          user && (user.role === "owner" || user.role === "admin")
            ? <CreateCampaign />
            : <Navigate to="/login" />
        }
      />
      <Route path="/dashboard" element={user ? <Dashboard role={user.role} /> : <Navigate to="/login" />} />
      <Route path="/admin/moderation" element={user && user.role === "admin" ? <CampaignModeration /> : <Navigate to="/login" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <ToastContainer position="top-center" autoClose={3000} />
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
