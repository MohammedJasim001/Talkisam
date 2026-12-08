import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import Login from "./pages/Login";
import Chat from "./pages/Chat";
import AddUser from "./pages/AddUser";

const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Failed to read the stored user:", error);
    return null;
  }
};

const ProtectedRoute = ({ allowedRole, children }) => {
  const authenticatedUser = useSelector((state) => state.auth.user);
  const user = authenticatedUser || getStoredUser();
  const token = localStorage.getItem("accessToken");
  const role = user?.role?.toLowerCase();

  if (!token || !user || !["admin", "user"].includes(role)) {
    return <Navigate to="/login" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={role === "admin" ? "/add-user" : "/chat"} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/chat"
        element={
          <ProtectedRoute allowedRole="user">
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat/:userId"
        element={
          <ProtectedRoute allowedRole="user">
            <Chat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-user"
        element={
          <ProtectedRoute allowedRole="admin">
            <AddUser />
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Login />} />
      <Route
        path="/:userId"
        element={
          <ProtectedRoute allowedRole="user">
            <Chat />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
