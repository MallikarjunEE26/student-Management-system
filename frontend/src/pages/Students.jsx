import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, BookOpen, X, Check, XCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
};

const statusBadge = {
    APPROVED: 'bg-green-100 text-green-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
    REJECTED: 'bg-red-100 text-red-700',
};

export default function Students() {
    const { isAdmin } = useAuth();
    const [students, setStudents] = useState([]);
    const [myProfile, setMyProfile] = useState(null);
    const [allCourses, setAllCourses] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [keyword, setKeyword] = useState('');
    const [courseFilter, setCourseFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Create / Edit modal
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    // Enroll modal
    const [enrollStudent, setEnrollStudent] = useState(null);
    const [selectedCourseId, setSelectedCourseId] = useState('');

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const fetchCourses = async () => {
        try {
            const res = await api.get('/courses', { params: { page: 0, size: 100 } });
            setAllCourses(res.data.data?.content || []);
        } catch {
            // non-blocking
        }
    };

    const fetchMyProfile = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/students/me');
            setMyProfile(res.data.data || res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load your student profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async (pageNum = page, kw = keyword, cId = courseFilter) => {
        setLoading(true);
        setError('');
        try {
            const params = { page: pageNum, size: 10 };
            if (kw.trim()) params.keyword = kw.trim();
            if (cId) params.courseId = cId;
            const res = await api.get('/students', { params });
            const data = res.data.data;
            setStudents(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchCourses();
        } else {
            fetchMyProfile();
        }
    }, [isAdmin]);

    useEffect(() => {
        if (isAdmin) {
            fetchStudents(page, keyword, courseFilter);
        }
    }, [isAdmin, page, courseFilter]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(0);
        fetchStudents(0, keyword, courseFilter);
    };

    const handleStatusChange = async (id, status) => {
        setError('');
        try {
            await api.patch(`/students/${id}/status`, null, { params: { status } });
            fetchStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update status');
        }
    };

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalOpen(true);
    };

    const openEdit = (s) => {
        setEditingId(s.id);
        setForm({
            firstName: s.firstName || '',
            lastName: s.lastName || '',
            email: s.email || '',
            phone: s.phone || '',
            dateOfBirth: s.dateOfBirth || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const payload = {
            ...form,
            phone: form.phone.trim() || null,
            dateOfBirth: form.dateOfBirth || null,
        };
        try {
            if (editingId) {
                await api.put(`/students/${editingId}`, payload);
            } else {
                await api.post('/students', payload);
            }
            setModalOpen(false);
            fetchStudents();
        } catch (err) {
            const resData = err.response?.data;
            const fieldErrors = resData?.data || resData?.errors;
            if (fieldErrors && typeof fieldErrors === 'object') {
                setError(Object.values(fieldErrors).join(', '));
            } else {
                setError(resData?.message || 'Failed to save student');
            }
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this student?')) return;
        try {
            await api.delete(`/students/${id}`);
            fetchStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete student');
        }
    };

    const handleEnroll = async (e) => {
        e.preventDefault();
        if (!selectedCourseId || !enrollStudent) return;
        setError('');
        try {
            await api.post(`/students/${enrollStudent.id}/courses/${selectedCourseId}`);
            setEnrollStudent(null);
            setSelectedCourseId('');
            fetchStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to enroll student');
        }
    };

    const handleUnenroll = async (studentId, courseId) => {
        setError('');
        try {
            await api.delete(`/students/${studentId}/courses/${courseId}`);
            fetchStudents();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to unenroll student');
        }
    };

    // --- STUDENT (ROLE_USER) VIEW ---
    if (!isAdmin) {
        return (
            <div className="max-w-3xl mx-auto p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">My Student Profile</h1>

                {error && (
                    <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>
                )}

                {loading ? (
                    <div className="bg-white rounded-xl p-8 text-center text-gray-500 border">Loading...</div>
                ) : myProfile ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {myProfile.firstName} {myProfile.lastName}
                                </h2>
                                <p className="text-sm text-gray-500">{myProfile.email}</p>
                            </div>
                            <span
                                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                    statusBadge[myProfile.status] || 'bg-gray-100 text-gray-700'
                                }`}
                            >
                                {myProfile.status || 'PENDING'}
                            </span>
                        </div>

                        {myProfile.status === 'PENDING' && (
                            <div className="p-3 text-sm text-yellow-800 bg-yellow-50 border border-yellow-200 rounded-lg">
                                Your registration is awaiting admin approval.
                            </div>
                        )}
                        {myProfile.status === 'REJECTED' && (
                            <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
                                Your registration was rejected. Contact an administrator for details.
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500 block">Phone</span>
                                <span className="font-medium text-gray-800">{myProfile.phone || '-'}</span>
                            </div>
                            <div>
                                <span className="text-gray-500 block">Date of Birth</span>
                                <span className="font-medium text-gray-800">{myProfile.dateOfBirth || '-'}</span>
                            </div>
                        </div>

                        <div>
                            <span className="text-sm text-gray-500 block mb-2">Enrolled Courses</span>
                            <div className="flex flex-wrap gap-2">
                                {(myProfile.courses || []).length === 0 ? (
                                    <span className="text-sm text-gray-400">Not enrolled in any courses yet.</span>
                                ) : (
                                    myProfile.courses.map((c) => (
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

    // --- ADMIN (ROLE_ADMIN) VIEW ---
    const enrolledIds = new Set((enrollStudent?.courses || []).map((c) => c.id));
    const availableCourses = allCourses.filter((c) => !enrolledIds.has(c.id));

    return (
        <div className="max-w-6xl mx-auto p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Students</h1>

                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={courseFilter}
                        onChange={(e) => {
                            setPage(0);
                            setCourseFilter(e.target.value);
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Courses</option>
                        {allCourses.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.courseCode} - {c.title}
                            </option>
                        ))}
                    </select>

                    <form onSubmit={handleSearch} className="flex items-center">
                        <input
                            type="text"
                            placeholder="Search name or email..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-l-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="submit"
                            className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-200"
                        >
                            <Search className="w-4 h-4 text-gray-600" />
                        </button>
                    </form>

                    <button
                        onClick={openCreate}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4" />
                        Add Student
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="px-6 py-3">Name</th>
                        <th className="px-6 py-3">Email</th>
                        <th className="px-6 py-3">Phone</th>
                        <th className="px-6 py-3">DOB</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Courses</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm">
                    {loading ? (
                        <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                Loading...
                            </td>
                        </tr>
                    ) : students.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                No students found.
                            </td>
                        </tr>
                    ) : (
                        students.map((s) => (
                            <tr key={s.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    {s.firstName} {s.lastName}
                                </td>
                                <td className="px-6 py-4 text-gray-700">{s.email}</td>
                                <td className="px-6 py-4 text-gray-600">{s.phone || '-'}</td>
                                <td className="px-6 py-4 text-gray-600">{s.dateOfBirth || '-'}</td>
                                <td className="px-6 py-4">
                                    <span
                                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                                            statusBadge[s.status] || 'bg-gray-100 text-gray-700'
                                        }`}
                                    >
                                        {s.status || 'APPROVED'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1.5">
                                        {(s.courses || []).length === 0 ? (
                                            <span className="text-gray-400 text-xs">None</span>
                                        ) : (
                                            s.courses.map((c) => (
                                                <span
                                                    key={c.id}
                                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-50 text-blue-700 rounded-full"
                                                >
                                                    {c.courseCode || c.title}
                                                    <button
                                                        onClick={() => handleUnenroll(s.id, c.id)}
                                                        title="Unenroll"
                                                        className="hover:text-red-600"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            ))
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right whitespace-nowrap space-x-1">
                                    {s.status !== 'APPROVED' && (
                                        <button
                                            onClick={() => handleStatusChange(s.id, 'APPROVED')}
                                            title="Approve"
                                            className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                                        >
                                            <Check className="w-4 h-4" />
                                        </button>
                                    )}
                                    {s.status !== 'REJECTED' && (
                                        <button
                                            onClick={() => handleStatusChange(s.id, 'REJECTED')}
                                            title="Reject"
                                            className="p-1.5 text-orange-600 hover:bg-orange-50 rounded"
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            setEnrollStudent(s);
                                            setSelectedCourseId('');
                                        }}
                                        title="Enroll in course"
                                        className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                                    >
                                        <BookOpen className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => openEdit(s)}
                                        title="Edit"
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(s.id)}
                                        title="Delete"
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-end gap-2 mt-4">
                    <button
                        disabled={page === 0}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-100"
                    >
                        Previous
                    </button>
                    <span className="text-sm text-gray-600">
                        Page {page + 1} of {totalPages}
                    </span>
                    <button
                        disabled={page + 1 >= totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-100"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Create / Edit Student Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">
                            {editingId ? 'Edit Student' : 'Add Student'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={form.firstName}
                                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={50}
                                        value={form.lastName}
                                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    maxLength={100}
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input
                                    type="text"
                                    maxLength={20}
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <input
                                    type="date"
                                    max={yesterday}
                                    value={form.dateOfBirth}
                                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                                >
                                    {editingId ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Enroll Course Modal */}
            {enrollStudent && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800 mb-1">Enroll in Course</h2>
                        <p className="text-sm text-gray-500 mb-4">
                            {enrollStudent.firstName} {enrollStudent.lastName}
                        </p>
                        <form onSubmit={handleEnroll} className="space-y-4">
                            <select
                                required
                                value={selectedCourseId}
                                onChange={(e) => setSelectedCourseId(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select a course...</option>
                                {availableCourses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.courseCode} - {c.title}
                                    </option>
                                ))}
                            </select>
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEnrollStudent(null)}
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!selectedCourseId}
                                    className="px-4 py-2 text-sm bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
                                >
                                    Enroll
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
