// Printable certificate, available only after finishing all lessons
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { totalMinutes } from "../ui";

export default function Certificate() {
    const { id } = useParams();
    const { user, token } = useAuth();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api("/api/enrollments/mine", { token })
            .then((d) => setItem(d.enrollments.find((e) => e.course._id === id) || null))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [id, token]);

    if (loading) return <p>Loading...</p>;
    if (!item) return <p className="error">You are not enrolled in this course. <Link to="/my-courses">Back</Link></p>;
    if (item.progress.percent < 100) {
        return (
            <p className="notice">
                Finish all lessons to unlock your certificate ({item.progress.percent}% done).{" "}
                <Link to={`/learn/${id}`}>Continue learning</Link>
            </p>
        );
    }

    const date = new Date(item.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

    return (
        <>
            <div className="row no-print">
                <Link to={`/learn/${id}`}>← Back to course</Link>
                <button className="btn" onClick={() => window.print()}>Download / Print</button>
            </div>

            <div className="certificate">
                <p className="cert-label">Certificate of Completion</p>
                <p>This is to certify that</p>
                <h1 className="cert-name">{user.name}</h1>
                <p>has successfully completed the course</p>
                <h2>{item.course.title}</h2>
                <p className="meta">{item.course.lessons.length} lessons · {totalMinutes(item.course)} minutes</p>
                <div className="cert-foot">
                    <div><strong>{date}</strong><span>Date</span></div>
                    <div><strong>LearnHub</strong><span>Platform</span></div>
                    <div><strong>{item.course.instructor}</strong><span>Instructor</span></div>
                </div>
            </div>
        </>
    );
}