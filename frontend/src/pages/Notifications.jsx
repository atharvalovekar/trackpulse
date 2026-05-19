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

  const TYPE_CONFIG = {
    critical: { icon: "!", leftColor: "#ef4444", iconBg: "#ef4444" },
    warning:  { icon: "⚠", leftColor: "#f97316", iconBg: "#f97316" },
    success:  { icon: "✓", leftColor: "#22c55e", iconBg: "#22c55e" },
    info:     { icon: "i", leftColor: "#5b6cf9",  iconBg: "#5b6cf9" },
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

  if (loading) {
    return <p style={{ color: "#64748b", fontSize: "14px" }}>Loading notifications…</p>;
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>Notifications</h1>
          <p style={{ fontSize: "13px", color: "#64748b" }}>
            {unread > 0 ? `${unread} unread` : "All caught up"} · {notifications.length} total
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={markAllRead}
            style={{
              padding: "8px 16px",
              background: "transparent",
              border: "1px solid #1e2537",
              borderRadius: "8px",
              color: "#94a3b8",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{
          background: "#0d1117", border: "1px solid #1e2537", borderRadius: "12px",
          padding: "60px 32px", textAlign: "center",
        }}>
          <div style={{ fontSize: "28px", marginBottom: "10px" }}>🔔</div>
          <p style={{ color: "#64748b", fontSize: "14px" }}>No notifications yet</p>
          <p style={{ color: "#475569", fontSize: "12px", marginTop: "6px" }}>
            Alerts appear here when project events occur (delays, risk changes, etc.)
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {notifications.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info;
            return (
              <div
                key={n.id}
                style={{
                  background: "#0d1117",
                  border: "1px solid #1e2537",
                  borderLeft: `3px solid ${cfg.leftColor}`,
                  borderRadius: "8px",
                  padding: "14px 16px",
                  opacity: n.is_read ? 0.65 : 1,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                }}
              >
                <div style={{
                  width: "26px", height: "26px",
                  borderRadius: "50%",
                  background: cfg.iconBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "11px", fontWeight: "700", color: "white",
                  flexShrink: 0, marginTop: "1px",
                }}>
                  {cfg.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <p style={{ fontSize: "13px", fontWeight: n.is_read ? "400" : "600", color: "#e2e8f0", marginBottom: "3px" }}>
                        {n.title}
                      </p>
                      <p style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.5" }}>{n.message}</p>
                      {n.project_id && (
                        <button
                          onClick={() => navigate(`/projects/${n.project_id}`)}
                          style={{ background: "transparent", border: "none", color: "#5b6cf9", fontSize: "12px", cursor: "pointer", padding: 0, marginTop: "4px" }}
                        >
                          View project →
                        </button>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", marginLeft: "16px", flexShrink: 0 }}>
                      <span style={{ fontSize: "11px", color: "#475569" }}>{timeAgo(n.created_at)}</span>
                      {!n.is_read && (
                        <button
                          onClick={() => markRead(n.id)}
                          style={{ background: "transparent", border: "none", color: "#5b6cf9", fontSize: "11px", cursor: "pointer", padding: 0 }}
                        >
                          Mark read
                        </button>
                      )}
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
