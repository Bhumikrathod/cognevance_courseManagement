// Full page of one course, shown before enrolling
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { categoryIcon, categoryStyle, totalMinutes } from "../ui";

export default function CourseDetail() {
    const { id } = useParams();
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [enrolled, setEnrolled] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api(`/api/courses/${id}`)
            .then((d) => setCourse(d.course))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    // Check whether this student already joined the course
    useEffect(() => {
        if (!token) return;
        api("/api/enrollments/mine", { token })
            .then((d) => setEnrolled(d.enrollments.some((e) => e.course._id === id)))
            .catch(() => { });
    }, [id, token]);

    async function enroll() {
        if (!user) return navigate("/login");
        setError("");
        try {
            await api("/api/enrollments", { method: "POST", body: { courseId: id }, token });
            setEnrolled(true);
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p>Loading...</p>;
    if (!course) return <p className="error">{error} <Link to="/">Back to courses</Link></p>;

    return (
        <>
            <Link to="/">← All courses</Link>

            <section className="detail-hero" style={categoryStyle(course.category)}>
                <span className="thumb-icon">{categoryIcon(course.category)}</span>
                <div>
                    <h1>{course.title}</h1>
                    <p>{course.category} · {course.level} · By {course.instructor}</p>
                    <p>{course.lessons.length} lessons · {totalMinutes(course)} minutes</p>
                </div>
            </section>

            <h2>About this course</h2>
            <p>{course.description}</p>

            <h2>What you will learn</h2>
            <ol className="syllabus">
                {course.lessons.map((l) => (
                    <li key={l._id}><span>{l.title}</span><span className="meta">{l.duration} min</span></li>
                ))}
            </ol>

            {error && <p className="error">{error}</p>}

            {user?.role === "admin" ? (
                <p className="notice">You are logged in as admin, so enrolling is turned off.</p>
            ) : enrolled ? (
                <Link className="btn" to={`/learn/${id}`}>Go to course</Link>
            ) : (
                <button className="btn" onClick={enroll}>Enroll now</button>
            )}
        </>
    );
}