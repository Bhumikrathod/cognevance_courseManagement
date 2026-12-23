// Statistics block shown at the top of the admin dashboard
import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export default function AdminStats({ refreshKey }) {
    const { token } = useAuth();
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    // Reload when a course is added or deleted
    useEffect(() => {
        api("/api/admin/stats", { token })
            .then(setStats)
            .catch((err) => setError(err.message));
    }, [token, refreshKey]);

    if (error) return <p className="error">{error}</p>;
    if (!stats) return <p>Loading statistics...</p>;

    const max = Math.max(1, ...stats.perCourse.map((c) => c.enrolled));

    return (
        <>
            <div className="stats wide">
                <div><strong>{stats.students}</strong><span>Students</span></div>
                <div><strong>{stats.courses}</strong><span>Courses</span></div>
                <div><strong>{stats.enrollments}</strong><span>Enrollments</span></div>
                <div><strong>{stats.completions}</strong><span>Completions</span></div>
                <div><strong>{stats.avgProgress}%</strong><span>Avg progress</span></div>
            </div>

            <h2>Enrollments per course</h2>
            <div className="bars">
                {stats.perCourse.length === 0 && <p>No courses yet.</p>}
                {stats.perCourse.map((c) => (
                    <div key={c.id}>
                        <div className="bar-top">
                            <span>{c.title}</span>
                            <span>{c.enrolled} enrolled · {c.completed} completed · avg {c.avgProgress}%</span>
                        </div>
                        <div className="track"><div className="fill" style={{ width: `${(c.enrolled / max) * 100}%` }} /></div>
                    </div>
                ))}
            </div>
        </>
    );
}