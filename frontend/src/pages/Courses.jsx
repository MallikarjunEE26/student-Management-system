import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = { courseCode: '', title: '', description: '' };

export default function Courses() {
    const { isAdmin } = useAuth();
    const [courses, setCourses] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const fetchCourses = async (pageNum = page, titleFilter = search) => {
        setLoading(true);
        setError('');
        try {
            const params = { page: pageNum, size: 10 };
            if (titleFilter.trim()) params.title = titleFilter.trim();
            const res = await api.get('/courses', { params });
            const data = res.data.data;
            setCourses(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses(page, search);
    }, [page]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(0);
        fetchCourses(0, search);
    };

    const openCreate = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalOpen(true);
    };

    const openEdit = (course) => {
        setEditingId(course.id);
        setForm({
            courseCode: course.courseCode || '',
            title: course.title || '',
            description: course.description || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editingId) {
                await api.put(`/courses/${editingId}`, form);
            } else {
                await api.post('/courses', form);
            }
            setModalOpen(false);
            fetchCourses();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save course');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this course?')) return;
        try {
            await api.delete(`/courses/${id}`);
            fetchCourses();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete course');
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Courses</h1>

                <div className="flex items-center gap-3">
                    <form onSubmit={handleSearch} className="flex items-center">
                        <input
                            type="text"
                            placeholder="Search by title..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-l-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            type="submit"
                            className="px-3 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg hover:bg-gray-200"
                        >
                            <Search className="w-4 h-4 text-gray-600" />
                        </button>
                    </form>

                    {isAdmin && (
                        <button
                            onClick={openCreate}
                            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                        >
                            <Plus className="w-4 h-4" />
                            Add Course
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                    <tr>
                        <th className="px-6 py-3">Code</th>
                        <th className="px-6 py-3">Title</th>
                        <th className="px-6 py-3">Description</th>
                        {isAdmin && <th className="px-6 py-3 text-right">Actions</th>}
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-sm">
                    {loading ? (
                        <tr>
                            <td colSpan={isAdmin ? 4 : 3} className="px-6 py-8 text-center text-gray-500">
                                Loading...
                            </td>
                        </tr>
                    ) : courses.length === 0 ? (
                        <tr>
                            <td colSpan={isAdmin ? 4 : 3} className="px-6 py-8 text-center text-gray-500">
                                No courses found.
                            </td>
                        </tr>
                    ) : (
                        courses.map((c) => (
                            <tr key={c.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">{c.courseCode}</td>
                                <td className="px-6 py-4 text-gray-800">{c.title}</td>
                                <td className="px-6 py-4 text-gray-600">{c.description}</td>
                                {isAdmin && (
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => openEdit(c)}
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(c.id)}
                                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                )}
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

            {modalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">
                            {editingId ? 'Edit Course' : 'Add Course'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
                                <input
                                    type="text"
                                    required
                                    value={form.courseCode}
                                    onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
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
        </div>
    );
}
