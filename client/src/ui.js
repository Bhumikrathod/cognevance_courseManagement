// Small helpers that give every category its own color and icon

// Same category always gets the same color
export function categoryStyle(category = "") {
    let hash = 0;
    for (const ch of category) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
    return {
        background: `linear-gradient(135deg, hsl(${hash} 70% 55%), hsl(${(hash + 45) % 360} 75% 42%))`,
    };
}

// Picks an icon from words in the category name
export function categoryIcon(category = "") {
    const c = category.toLowerCase();
    if (c.includes("web") || c.includes("front")) return "🌐";
    if (c.includes("back") || c.includes("node") || c.includes("api")) return "🛠️";
    if (c.includes("data") || c.includes("sql")) return "📊";
    if (c.includes("program") || c.includes("code")) return "💻";
    if (c.includes("design")) return "🎨";
    return "📚";
}

// Total minutes of all lessons in a course
export const totalMinutes = (course) =>
    course.lessons.reduce((sum, l) => sum + (l.duration || 0), 0);

// Turns a YouTube link into a safe embed link. Any other link returns "" (nothing is embedded)
export function youtubeEmbed(url = "") {
    try {
        const u = new URL(url);
        let id = "";
        if (u.hostname === "youtu.be") id = u.pathname.slice(1);
        else if (u.hostname === "www.youtube.com" || u.hostname === "youtube.com") {
            id = u.searchParams.get("v") || u.pathname.split("/").pop();
        }
        return /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/embed/${id}` : "";
    } catch {
        return "";
    }
}