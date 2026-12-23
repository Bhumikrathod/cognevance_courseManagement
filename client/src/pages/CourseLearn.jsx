// Course page: lessons checklist that updates progress
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export default function CourseLearn() {
    const { id } = useParams();
    const { token } = useAuth();
    const [course, setCourse] = useState(null);
    const [done, setDone] = useState([]); // Ids of completed lessons
    const [progress, setProgress] = useState({ done: 0, total: 0, percent: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Find this course among the student's enrollments
    useEffect(() => {
        api("/api/enrollments/mine", { token })
            .then((d) => {
                const found = d.enrollments.find((e) => e.course._id === id);
                if (!found) return setError("You are not enrolled in this course.");
                setCourse(found.course);
                setDone(found.completedLessons.map(String));
                setProgress(found.progress);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id, token]);

    // Mark a lesson as done or undo it
    async function toggle(lessonId) {
        setError("");
        try {
            const data = await api(`/api/enrollments/${id}/lessons/${lessonId}`, { method: "PATCH", token });
            setProgress(data.progress);
            setDone(done.includes(lessonId) ? done.filter((x) => x !== lessonId) : [...done, lessonId]);
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p>Loading...</p>;
    if (!course) return <p className="error">{error} <Link to="/my-courses">Back</Link></p>;

    return (
        <>
            <Link to="/my-courses">← My courses</Link>
            <h1>{course.title}</h1>
            <p className="meta">{course.category} · {course.level} · By {course.instructor}</p>
            <p>{course.description}</p>

            <div className="track big"><div className="fill" style={{ width: `${progress.percent}%` }} /></div>
            <p className="meta">{progress.done} of {progress.total} lessons completed ({progress.percent}%)</p>
            {progress.percent === 100 && <p className="notice">🎉 Course completed. Well done!</p>}
            {error && <p className="error">{error}</p>}

            <ul className="lessons">
                {course.lessons.map((l, index) => (
                    <li key={l._id} className={done.includes(l._id) ? "done" : ""}>
                        <label>
                            <input type="checkbox" checked={done.includes(l._id)} onChange={() => toggle(l._id)} />
                            <span>{index + 1}. {l.title}</span>
                        </label>
                        <span className="meta">{l.duration} min</span>
                    </li>
                ))}
            </ul>
        </>
    );
}