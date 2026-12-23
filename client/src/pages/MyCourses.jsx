// Student dashboard: enrolled courses with progress
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { categoryIcon, categoryStyle } from "../ui";

export default function MyCourses() {
    const { token } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/api/enrollments/mine", { token })
            .then((d) => setItems(d.enrollments))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [token]);

    // Leave a course after asking for confirmation
    async function leave(courseId) {
        if (!window.confirm("Leave this course? Your progress will be lost.")) return;
        try {
            await api(`/api/enrollments/${courseId}`, { method: "DELETE", token });
            setItems(items.filter((i) => i.course._id !== courseId));
        } catch (err) {
            setError(err.message);
        }
    }

    const completed = items.filter((i) => i.progress.percent === 100).length;

    return (
        <>
            <h1>My courses</h1>

            <div className="stats">
                <div><strong>{items.length}</strong><span>Enrolled</span></div>
                <div><strong>{completed}</strong><span>Completed</span></div>
                <div><strong>{items.length - completed}</strong><span>In progress</span></div>
            </div>

            {error && <p className="error">{error}</p>}
            {loading && <p>Loading...</p>}
            {!loading && items.length === 0 && (
                <p>You have not enrolled in any course yet. <Link to="/">Browse courses</Link></p>
            )}

            <div className="grid">
                {items.map((i) => (
                    <article className="card course" key={i.id}>
                        <div className="thumb" style={categoryStyle(i.course.category)}>
                            <span className="thumb-icon">{categoryIcon(i.course.category)}</span>
                            <em className="badge">{i.progress.percent === 100 ? "Completed ✓" : `${i.progress.percent}%`}</em>
                        </div>
                        <div className="card-body">
                            <span className="tag">{i.course.category} · {i.course.level}</span>
                            <h3>{i.course.title}</h3>
                            <div className="track"><div className="fill" style={{ width: `${i.progress.percent}%` }} /></div>
                            <p className="meta">{i.progress.done} of {i.progress.total} lessons completed</p>
                            <Link className="btn" to={`/learn/${i.course._id}`}>
                                {i.progress.percent === 100 ? "Review course" : i.progress.done ? "Continue learning" : "Start course"}
                            </Link>
                            <button className="link-btn" onClick={() => leave(i.course._id)}>Leave course</button>
                        </div>
                    </article>
                ))}
            </div>
        </>
    );
}