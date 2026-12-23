// Admin dashboard: add, edit and delete courses
import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import AdminStats from "./AdminStats";

const emptyForm = { title: "", description: "", category: "", level: "Beginner", instructor: "", lessonsText: "" };

// Turns "Title | 10 | video link" lines into lesson objects, keeping ids of lessons that already exist
function parseLessons(text, existing = []) {
    return text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const [title, mins, videoUrl] = line.split("|").map((s) => s.trim());
            const old = existing.find((l) => l.title === title);
            return { ...(old ? { _id: old._id } : {}), title, duration: Number(mins) || 10, videoUrl: videoUrl || "" };
        });
}

export default function Admin() {
    const { user, token } = useAuth();
    const [courses, setCourses] = useState([]);
    const [form, setForm] = useState({ ...emptyForm, instructor: user.name });
    const [editing, setEditing] = useState(null); // Course being edited, or null for a new one
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const load = () => api("/api/courses").then((d) => setCourses(d.courses)).catch((err) => setError(err.message));
    useEffect(() => { load(); }, []);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    function reset() {
        setEditing(null);
        setForm({ ...emptyForm, instructor: user.name });
    }

    // Fill the form with an existing course
    function startEdit(course) {
        setEditing(course);
        setMessage("");
        setForm({
            title: course.title,
            description: course.description,
            category: course.category,
            level: course.level,
            instructor: course.instructor,
            lessonsText: course.lessons
                .map((l) => `${l.title} | ${l.duration}${l.videoUrl ? ` | ${l.videoUrl}` : ""}`)
                .join("\n"),
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError("");
        setMessage("");

        const { lessonsText, ...rest } = form;
        const body = { ...rest, lessons: parseLessons(lessonsText, editing?.lessons) };

        // A course needs at least one lesson, otherwise progress cannot be tracked
        if (body.lessons.length === 0) {
            setError("Please add at least one lesson.");
            setBusy(false);
            return;
        }

        try {
            if (editing) {
                await api(`/api/courses/${editing._id}`, { method: "PUT", body, token });
                setMessage("Course updated.");
            } else {
                await api("/api/courses", { method: "POST", body, token });
                setMessage("Course created.");
            }
            reset();
            load();
        } catch (err) {
            setError(err.message);
        }
        setBusy(false);
    }

    async function remove(course) {
        if (!window.confirm(`Delete "${course.title}"? Student enrollments will be removed too.`)) return;
        try {
            await api(`/api/courses/${course._id}`, { method: "DELETE", token });
            setMessage("Course deleted.");
            load();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <>
            <h1>Admin dashboard</h1>
            <AdminStats refreshKey={courses.length} />

            <form className="admin-form" onSubmit={submit}>
                <h2>{editing ? `Edit: ${editing.title}` : "Add a new course"}</h2>
                <input name="title" placeholder="Course title" value={form.title} onChange={change} required />
                <textarea name="description" rows="3" placeholder="Description" value={form.description} onChange={change} required />
                <div className="row">
                    <input name="category" placeholder="Category, e.g. Web Development" value={form.category} onChange={change} required />
                    <select name="level" value={form.level} onChange={change}>
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                    </select>
                    <input name="instructor" placeholder="Instructor" value={form.instructor} onChange={change} required />
                </div>
                <textarea
                    name="lessonsText"
                    rows="5"
                    placeholder={"Lessons, one per line: Title | minutes | YouTube link (optional)\nWhat is React? | 10 | https://www.youtube.com/watch?v=VIDEO_ID\nComponents | 20"}
                    value={form.lessonsText}
                    onChange={change}
                />
                <div className="row">
                    <button className="btn" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Add course"}</button>
                    {editing && <button type="button" className="link-btn" onClick={reset}>Cancel</button>}
                </div>
                {error && <p className="error">{error}</p>}
                {message && <p className="notice">{message}</p>}
            </form>

            <h2>All courses ({courses.length})</h2>
            <div className="table-wrap">
                <table>
                    <thead>
                        <tr><th>Title</th><th>Category</th><th>Level</th><th>Lessons</th><th></th></tr>
                    </thead>
                    <tbody>
                        {courses.map((c) => (
                            <tr key={c._id}>
                                <td data-label="Title">{c.title}</td>
                                <td data-label="Category">{c.category}</td>
                                <td data-label="Level">{c.level}</td>
                                <td data-label="Lessons">{c.lessons.length}</td>
                                <td className="actions">
                                    <button className="link-btn" onClick={() => startEdit(c)}>Edit</button>
                                    <button className="link-btn danger" onClick={() => remove(c)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}