import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Admin from "./pages/Admin";
import CourseLearn from "./pages/CourseLearn";
import Courses from "./pages/Courses";
import Login from "./pages/Login";
import MyCourses from "./pages/MyCourses";
import Register from "./pages/Register";
import Certificate from "./pages/Certificate";
import CourseDetail from "./pages/CourseDetail";

// Blocks a page unless the user is logged in (and has the right role, if one is given)
function Protected({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

// Top navigation bar
function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav>
      <Link className="logo" to="/">LearnHub</Link>
      <div className="nav-links">
        <Link to="/">Courses</Link>
        {user?.role === "student" && <Link to="/my-courses">My courses</Link>}
        {user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {user ? (
          <>
            <span className="avatar" title={`${user.name} (${user.role})`}>
              {user.name[0].toUpperCase()}
            </span>
            <button
              className="btn small"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link className="btn small" to="/register">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Courses />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/my-courses" element={<Protected role="student"><MyCourses /></Protected>} />
          <Route path="/learn/:id" element={<Protected role="student"><CourseLearn /></Protected>} />
          <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/certificate/:id" element={<Protected role="student"><Certificate /></Protected>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      <footer>© {new Date().getFullYear()} LearnHub. Built with React, Express and MongoDB.</footer>
    </>
  );
}