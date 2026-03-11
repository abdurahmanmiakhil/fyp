import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../config';
import { Bell } from 'lucide-react';

const AnnouncementBanner = () => {
    const [announcements, setAnnouncements] = useState([]);

    useEffect(() => {
        const fetchActive = async () => {
            try {
                const response = await axios.get(`${API_BASE}/api/announcements`);
                setAnnouncements(response.data);
            } catch (err) {
                console.error("Failed to fetch announcements");
            }
        };
        fetchActive();
    }, []);

    if (announcements.length === 0) return null;

    return (
        <div className="mb-6 space-y-3">
            {announcements.map((ann) => (
                <div key={ann.id} className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg shadow-sm flex items-start space-x-3">
                    <Bell className="text-blue-500 mt-1 flex-shrink-0" size={20} />
                    <div>
                        <h4 className="font-semibold text-blue-800">{ann.title}</h4>
                        <p className="text-blue-700 text-sm mt-1">{ann.content}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AnnouncementBanner;
