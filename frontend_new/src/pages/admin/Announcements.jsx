import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import SectionHeader from '../../components/ui/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Trash2, Edit, Plus, CheckCircle, XCircle } from 'lucide-react';

const Announcements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', content: '', is_active: true });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const response = await api.get('/api/announcements/all');
            setAnnouncements(response.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch announcements');
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/api/announcements/${editingId}`, formData);
            } else {
                await api.post('/api/announcements', formData);
            }
            fetchAnnouncements();
            resetForm();
        } catch (err) {
            setError('Failed to save announcement');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/api/announcements/${id}`);
            fetchAnnouncements();
        } catch (err) {
            setError('Failed to delete');
        }
    };

    const handleEdit = (announcement) => {
        setFormData({
            title: announcement.title,
            content: announcement.content,
            is_active: announcement.is_active
        });
        setEditingId(announcement.id);
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({ title: '', content: '', is_active: true });
        setEditingId(null);
        setShowForm(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <SectionHeader title="Announcement Management" subtitle="Manage system-wide broadcasts" />
                <Button onClick={() => setShowForm(!showForm)} icon={showForm ? XCircle : Plus}>
                    {showForm ? 'Cancel' : 'New Announcement'}
                </Button>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}

            {showForm && (
                <Card className="mb-6 border-l-4 border-l-primary-600">
                    <h3 className="text-lg font-semibold mb-4">{editingId ? 'Edit Announcement' : 'Create Announcement'}</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Content</label>
                            <textarea
                                required
                                rows={4}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            />
                        </div>
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="is_active"
                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                checked={formData.is_active}
                                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            />
                            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">Active</label>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <Button variant="outline" onClick={resetForm}>Cancel</Button>
                            <Button type="submit">{editingId ? 'Update' : 'Create'}</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="grid gap-4">
                {announcements.map((ann) => (
                    <Card key={ann.id} className={`flex justify-between items-start ${!ann.is_active && 'opacity-60 bg-gray-50'}`}>
                        <div>
                            <div className="flex items-center space-x-2">
                                <h4 className="font-semibold text-lg">{ann.title}</h4>
                                {ann.is_active ?
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Active</span> :
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">Inactive</span>
                                }
                            </div>
                            <p className="text-gray-600 mt-1 whitespace-pre-wrap">{ann.content}</p>
                            <p className="text-xs text-gray-400 mt-2">Posted on {new Date(ann.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => handleEdit(ann)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
                                <Edit size={18} />
                            </button>
                            <button onClick={() => handleDelete(ann.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </Card>
                ))}
                {announcements.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500">No announcements found. Create one to get started.</div>
                )}
            </div>
        </div>
    );
};

export default Announcements;
