import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayoutAccountSidebar from "./components/Dashboard";
import ChatStatistics from "./components/ChatStatistics";
import UserManagement from "./components/UserManagement";
import GroupManagement from "./components/GroupManagement";
import Login from "./components/Login";
import { useState, useEffect } from "react";
import { authService } from "./services/apiService";
import { Box, CircularProgress, Typography } from "@mui/material";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = authService.isAuthenticated();
        setIsAuthenticated(isAuth);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Checking authentication status...</Typography>
      </Box>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayoutAccountSidebar />
          </ProtectedRoute>
        }>
          <Route index element={<UserManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="groups" element={<GroupManagement />} />
          <Route path="statistics" element={<ChatStatistics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
