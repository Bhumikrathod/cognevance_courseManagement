// Course page: video player, lesson list and progress
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { youtubeEmbed } from "../ui";

export default function CourseLearn() {
    const { id } = useParams();
    const { token } = useAuth();
    const [course, setCourse] = useState(null);
    const [done, setDone] = useState([]); // Ids of completed lessons
    const [progress, setProgress] = useState({ done: 0, total: 0, percent: 0 });
    const [currentId, setCurrentId] = useState(null); // Lesson shown in the player
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Find this course among the student's enrollments
    useEffect(() => {
        api("/api/enrollments/mine", { token })
            .then((d) => {
                const found = d.enrollments.find((e) => e.course._id === id);
                if (!found) return setError("You are not enrolled in this course.");
                const doneIds = found.completedLessons.map(String);
                setCourse(found.course);
                setDone(doneIds);
                setProgress(found.progress);
                // Start at the first lesson that is not finished yet
                const next = found.course.lessons.find((l) => !doneIds.includes(l._id)) || found.course.lessons[0];
                setCurrentId(next ? next._id : null);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id, token]);

    // Mark a lesson as done or undo it
    async function toggle(lessonId) {
        setError("");
        const wasDone = done.includes(lessonId);
        try {
            const data = await api(`/api/enrollments/${id}/lessons/${lessonId}`, { method: "PATCH", token });
            setProgress(data.progress);
            setDone(wasDone ? done.filter((x) => x !== lessonId) : [...done, lessonId]);

            // After finishing a lesson, move on to the next one
            if (!wasDone) {
                const index = course.lessons.findIndex((l) => l._id === lessonId);
                const nextLesson = course.lessons[index + 1];
                if (nextLesson) setCurrentId(nextLesson._id);
            }
        } catch (err) {
            setError(err.message);
        }
    }

    if (loading) return <p>Loading...</p>;
    if (!course) return <p className="error">{error} <Link to="/my-courses">Back</Link></p>;

    const current = course.lessons.find((l) => l._id === currentId);
    const embed = current ? youtubeEmbed(current.videoUrl) : "";

    return (
        <>
            <Link to="/my-courses">← My courses</Link>
            <h1>{course.title}</h1>
            <p className="meta">{course.category} · {course.level} · By {course.instructor}</p>

            <div className="track big"><div className="fill" style={{ width: `${progress.percent}%` }} /></div>
            <p className="meta">{progress.done} of {progress.total} lessons completed ({progress.percent}%)</p>

            {progress.percent === 100 && (
                <div className="notice">
                    🎉 Course completed. Well done!{" "}
                    <Link to={`/certificate/${id}`}><strong>Get your certificate →</strong></Link>
                </div>
            )}
            {error && <p className="error">{error}</p>}

            {/* Player for the selected lesson */}
            {current && (
                <section className="player">
                    <h2>{current.title}</h2>
                    {embed ? (
                        <div className="video">
                            <iframe
                                src={embed}
                                title={current.title}
                                allow="accelerometer; encrypted-media; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    ) : (
                        <p className="meta">No video for this lesson. Read or practise it, then mark it as complete.</p>
                    )}
                    <button className="btn" onClick={() => toggle(current._id)}>
                        {done.includes(current._id) ? "Mark as not done" : "Mark as complete"}
                    </button>
                </section>
            )}

            <h2>Lessons</h2>
            <ul className="lessons">
                {course.lessons.map((l, index) => (
                    <li
                        key={l._id}
                        className={`${done.includes(l._id) ? "done" : ""} ${l._id === currentId ? "current" : ""}`}
                    >
                        <input
                            type="checkbox"
                            aria-label={`Mark ${l.title} as done`}
                            checked={done.includes(l._id)}
                            onChange={() => toggle(l._id)}
                        />
                        <button className="lesson-title" onClick={() => setCurrentId(l._id)}>
                            {index + 1}. {l.title}
                        </button>
                        <span className="meta">{l.duration} min</span>
                    </li>
                ))}
            </ul>
        </>
    );
}