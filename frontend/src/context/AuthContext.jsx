import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const saveSession = (authData) => {
        const { token, username, role } = authData;
        const userData = { username, role };
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const login = async (credentials) => {
        const res = await api.post('/auth/login', credentials);
        saveSession(res.data.data);
        return res.data;
    };

    const register = async (payload) => {
        const res = await api.post('/auth/register', payload);
        saveSession(res.data.data);
        return res.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN';

    return (
        <AuthContext.Provider value={{ user, isAdmin, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
