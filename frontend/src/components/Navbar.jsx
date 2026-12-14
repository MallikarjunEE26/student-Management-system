import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, GraduationCap } from 'lucide-react';

export default function Navbar() {
    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    if (!user) return null;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const linkClass = (path) =>
        `px-3 py-1.5 rounded-lg text-sm font-medium ${
            pathname === path ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
        }`;

    return (
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 font-bold text-gray-800">
                    <GraduationCap className="w-6 h-6 text-blue-600" />
                    <span>SMS</span>
                </div>
                <div className="flex items-center gap-2">
                    {isAdmin ? (
                        <Link to="/students" className={linkClass('/students')}>Students</Link>
                    ) : (
                        <Link to="/profile" className={linkClass('/profile')}>My Profile</Link>
                    )}
                    <Link to="/courses" className={linkClass('/courses')}>Courses</Link>
                </div>
            </div>

            <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          {user.username}{' '}
            <span className="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-100 font-medium">
            {isAdmin ? 'ADMIN' : 'USER'}
          </span>
        </span>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </div>
        </nav>
    );
}
