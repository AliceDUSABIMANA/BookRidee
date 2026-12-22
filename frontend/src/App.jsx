  import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import PassengerDashboard from "./pages/PassengerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";


function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
            path="/register"
            element={<Register />}
            
            
            />

            <Route
        path="/forgot-password"
        element={<ForgotPassword />}
/>

                <Route
                    path="/passenger-dashboard"
                    element={<PassengerDashboard />}
                />

                <Route
                    path="/admin-dashboard"
                    element={<AdminDashboard />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;