import { useEffect, useState } from 'react';
import api from '../api/axios';

const statusBadge = {
    APPROVED: 'bg-green-100 text-green-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
    REJECTED: 'bg-red-100 text-red-700',
};

export default function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await api.get('/students/me');
                setProfile(res.data.data || res.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load your student profile');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">My Student Profile</h1>

            {error && (
                <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>
            )}

            {loading ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-500 border">Loading...</div>
            ) : profile ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
                    <div className="flex items-center justify-between border-b pb-4">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                {profile.firstName} {profile.lastName}
                            </h2>
                            <p className="text-sm text-gray-500">{profile.email}</p>
                        </div>
                        <span
                            className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                statusBadge[profile.status] || 'bg-gray-100 text-gray-700'
                            }`}
                        >
                            {profile.status || 'PENDING'}
                        </span>
                    </div>

                    {profile.status === 'PENDING' && (
                        <div className="p-3 text-sm text-yellow-800 bg-yellow-50 border border-yellow-200 rounded-lg">
                            Your registration is awaiting admin approval.
                        </div>
                    )}
                    {profile.status === 'REJECTED' && (
                        <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
                            Your registration was rejected. Contact an administrator for details.
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-gray-500 block">Phone</span>
                            <span className="font-medium text-gray-800">{profile.phone || '-'}</span>
                        </div>
                        <div>
                            <span className="text-gray-500 block">Date of Birth</span>
                            <span className="font-medium text-gray-800">{profile.dateOfBirth || '-'}</span>
                        </div>
                    </div>

                    <div>
                        <span className="text-sm text-gray-500 block mb-2">Enrolled Courses</span>
                        <div className="flex flex-wrap gap-2">
                            {(profile.courses || []).length === 0 ? (
                                <span className="text-sm text-gray-400">Not enrolled in any courses yet.</span>
                            ) : (
                                profile.courses.map((c) => (
                                    <span
                                        key={c.id}
                                        className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full"
                                    >
                                        {c.courseCode ? `${c.courseCode} - ${c.title}` : c.title}
                                    </span>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
