import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Notifications({ user, onRead }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await fetch(`${API}/notifications/${user.id}`).then(r => r.json()).catch(() => []);
    setNotifications(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const markRead = async (id) => {
    await fetch(`${API}/notifications/${id}/read`, { method: "PUT" });
    setNotifications(n => n.map(x => x.id === id ? { ...x, is_read: 1 } : x));
    onRead?.();
  };

  const markAllRead = async () => {
    await fetch(`${API}/notifications/user/${user.id}/read-all`, { method: "PUT" });
    setNotifications(n => n.map(x => ({ ...x, is_read: 1 })));
    onRead?.();
  };

  const getStyle = (type) => {
    if (type === "critical") return "border-red-500 bg-red-900/10";
    if (type === "warning") return "border-orange-400 bg-orange-900/10";
    if (type === "success") return "border-green-400 bg-green-900/10";
    return "border-slate-600";
  };

  const getIcon = (type) => {
    if (type === "critical") return { icon: "!", cls: "bg-red-600 text-white" };
    if (type === "warning") return { icon: "⚠", cls: "bg-orange-500 text-white" };
    if (type === "success") return { icon: "✓", cls: "bg-green-600 text-white" };
    return { icon: "i", cls: "bg-blue-600 text-white" };
  };

  const timeAgo = (ts) => {
    if (!ts) return "";
    const diff = Date.now() - new Date(ts);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const unread = notifications.filter(n => !n.is_read).length;

  if (loading) return <div className="text-gray-400">Loading notifications...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-gray-400">
            {unread > 0 ? `${unread} unread` : "All caught up"} · {notifications.length} total
          </p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="border border-slate-600 px-4 py-2 rounded text-sm hover:bg-slate-700 transition">
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-12 text-center">
          <p className="text-gray-400 text-lg mb-2">No notifications</p>
          <p className="text-gray-500 text-sm">Notifications appear here when project events occur (delays logged, risk changes, etc.)</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => {
            const style = getStyle(n.type);
            const icon = getIcon(n.type);
            return (
              <div
                key={n.id}
                className={`bg-slate-800 p-4 rounded-xl border-l-4 ${style} ${!n.is_read ? "ring-1 ring-slate-600" : "opacity-70"}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${icon.cls}`}>
                    {icon.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className={`font-medium text-sm ${!n.is_read ? "text-white" : "text-gray-300"}`}>{n.title}</p>
                        <p className="text-gray-400 text-sm mt-0.5">{n.message}</p>
                        {n.project_id && (
                          <button
                            onClick={() => navigate(`/projects/${n.project_id}`)}
                            className="text-blue-400 text-xs mt-1 hover:underline"
                          >
                            View project →
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1 ml-4 flex-shrink-0">
                        <span className="text-gray-500 text-xs">{timeAgo(n.created_at)}</span>
                        {!n.is_read && (
                          <button onClick={() => markRead(n.id)} className="text-blue-400 text-xs hover:underline">
                            Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
