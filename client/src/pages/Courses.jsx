import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export default function Courses() {
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [q, setQ] = useState("");
    const [category, setCategory] = useState("");
    const [level, setLevel] = useState("");
    const [enrolledIds, setEnrolledIds] = useState([]); // Courses this student already joined
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    // Build the category dropdown once from all courses
    useEffect(() => {
        api("/api/courses")
            .then((d) => setCategories([...new Set(d.courses.map((c) => c.category))]))
            .catch(() => { });
    }, []);

    // Load courses whenever a filter changes (small delay while typing)
    useEffect(() => {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (category) params.set("category", category);
        if (level) params.set("level", level);

        const timer = setTimeout(() => {
            setLoading(true);
            api(`/api/courses?${params}`)
                .then((d) => setCourses(d.courses))
                .catch((err) => setMessage(err.message))
                .finally(() => setLoading(false));
        }, 300);
        return () => clearTimeout(timer);
    }, [q, category, level]);

    // Find out which courses the logged-in student already joined
    useEffect(() => {
        if (!token) {
            setEnrolledIds([]);
            return;
        }
        api("/api/enrollments/mine", { token })
            .then((d) => setEnrolledIds(d.enrollments.map((e) => e.course._id)))
            .catch(() => { });
    }, [token]);

    async function enroll(courseId) {
        if (!user) return navigate("/login");
        setMessage("");
        try {
            await api("/api/enrollments", { method: "POST", body: { courseId }, token });
            setEnrolledIds([...enrolledIds, courseId]);
            setMessage("Enrolled successfully!");
        } catch (err) {
            setMessage(err.message);
        }
    }

    return (
        <>
            <h1>Explore courses</h1>

            <div className="filters">
                <input placeholder="Search courses..." value={q} onChange={(e) => setQ(e.target.value)} />
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All categories</option>
                    {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                    <option value="">All levels</option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                </select>
            </div>

            {message && <p className="notice">{message}</p>}
            {loading && <p>Loading...</p>}
            {!loading && courses.length === 0 && <p>No courses found.</p>}

            <div className="grid">
                {courses.map((c) => (
                    <article className="card" key={c._id}>
                        <span className="tag">{c.category} · {c.level}</span>
                        <h3>{c.title}</h3>
                        <p>{c.description}</p>
                        <p className="meta">By {c.instructor} · {c.lessons.length} lessons</p>
                        {user?.role === "admin" ? null : enrolledIds.includes(c._id) ? (
                            <button className="btn" disabled>Enrolled ✓</button>
                        ) : (
                            <button className="btn" onClick={() => enroll(c._id)}>Enroll</button>
                        )}
                    </article>
                ))}
            </div>
        </>
    );
}