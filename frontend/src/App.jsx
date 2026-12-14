import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import Students from './pages/Students';



export default function App() {
  return (
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50">
            <Navbar />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                  path="/students"
                  element={
                    <ProtectedRoute>
                      <Students/>
                    </ProtectedRoute>
                  }
              />
              <Route
                  path="/courses"
                  element={
                    <ProtectedRoute>
                      <Courses />
                    </ProtectedRoute>
                  }
              />
              <Route path="*" element={<Navigate to="/students" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
  );
}
