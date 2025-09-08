import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * AnnouncementPage
 *
 * A modern, professional, and accessible intranet portal announcement list view.
 * - Header with logo, search, user menu, notification bell
 * - Collapsible left sidebar navigation
 * - Main content focusing on Announcements with search, filter, and sort
 * - Announcement cards: title, preview, tags, author/date, attachments, unread indicator
 * - Pinned/important announcements float to the top with highlighted styling
 * - Detail modal with full content, attachments, acknowledge/like/bookmark/share, comments
 * - Recent announcements widget on the right; optional admin analytics panel
 * - Keyboard navigation and ARIA attributes for accessibility
 *
 * Note: This is a self-contained component; styles are embedded for portability.
 */

const COLORS = {
  brandBlue: "#2563eb",
  brandBlueHover: "#1d4ed8",
  brandBlueSubtle: "#e0ecff",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray300: "#d1d5db",
  gray500: "#6b7280",
  gray700: "#374151",
  gray900: "#111827",
  white: "#ffffff",
  green: "#059669",
  red: "#dc2626",
  orange: "#d97706",
  purple: "#7c3aed",
  yellow: "#ca8a04",
};

function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function classNames(...list) {
  return list.filter(Boolean).join(" ");
}

function useKeydown(handler) {
  useEffect(() => {
    const onKeyDown = (e) => handler(e);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handler]);
}

// Minimal inline SVG icon components
const Icon = {
  Logo: (props) => (
    <svg viewBox="0 0 32 32" width={24} height={24} aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={COLORS.brandBlue} />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      <rect x="2" y="6" width="28" height="20" rx="4" fill="url(#g)" />
      <path d="M9 22l6-12 6 12" stroke={COLORS.white} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  ),
  Search: (props) => (
    <svg width={18} height={18} viewBox="0 0 20 20" fill="none" stroke="currentColor" {...props}>
      <path strokeWidth="2" strokeLinecap="round" d="M19 19l-4.35-4.35" />
      <circle cx="9" cy="9" r="6" strokeWidth="2" />
    </svg>
  ),
  Bell: (props) => (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .53-.21 1.04-.59 1.41L4 17h5" strokeWidth="2" strokeLinecap="round"/>
      <path d="M9 17a3 3 0 0 0 6 0" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  ChevronRight: (props) => (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M9 6l6 6-6 6" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  Menu: (props) => (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M3 6h18M3 12h18M3 18h18" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  Attachment: (props) => (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M21.44 11.05l-8.49 8.49a6 6 0 1 1-8.49-8.49l9.19-9.19a4 4 0 1 1 5.66 5.66l-9.19 9.19a2 2 0 1 1-2.83-2.83l8.49-8.49" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  Bookmark: (props) => (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" strokeWidth="2" />
    </svg>
  ),
  Like: (props) => (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 5.65-7 10-7 10z" strokeWidth="2" />
    </svg>
  ),
  Share: (props) => (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.59 13.51l6.83 3.98M15.41 6.51L8.59 10.49" strokeWidth="2" />
    </svg>
  ),
  Close: (props) => (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  Dot: ({ color = COLORS.brandBlue }) => (
    <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 9999, background: color }} aria-hidden="true" />
  ),
};

// Sample announcement data
const SAMPLE_ANNOUNCEMENTS = [
  {
    id: "a-001",
    title: "Important Update: New Company Policies",
    description:
      "Effective immediately, all employees must adhere to the updated policies regarding remote work and data security.",
    content:
      "We have released the latest updates to our company policies, including adjustments to remote work guidelines, device security practices, and time-off request procedures. Please review the full document and contact HR if you have questions.",
    department: "HR",
    tags: ["Urgent"],
    priority: "Urgent",
    pinned: true,
    unread: true,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    author: "HR Department",
    attachments: [
      { name: "policy_update.pdf", url: "#" },
    ],
    likes: 42,
    reads: 350,
    acknowledgements: 280,
    comments: [
      { id: "c1", author: "Alex", text: "Thanks for the heads up!", date: new Date().toISOString() },
    ],
  },
  {
    id: "a-002",
    title: "Q3 Earnings Report",
    description: "Our Q3 earnings report is now available for review.",
    content:
      "The company has shown strong performance across all sectors, with significant growth in our tech division.",
    department: "Finance",
    tags: ["Finance"],
    priority: "High",
    pinned: false,
    unread: false,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    author: "Finance Team",
    attachments: [],
    likes: 18,
    reads: 220,
    acknowledgements: 190,
    comments: [],
  },
  {
    id: "a-003",
    title: "Upcoming Team Building Event",
    description:
      "Join us for a fun-filled team-building event next month! Activities include a scavenger hunt and friendly sports.",
    content:
      "Sign up by the end of the week. Lunch and refreshments provided. Bring comfortable shoes!",
    department: "Events",
    tags: ["Events"],
    priority: "Medium",
    pinned: false,
    unread: true,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 9).toISOString(),
    author: "HR Department",
    attachments: [{ name: "schedule.pdf", url: "#" }],
    likes: 12,
    reads: 160,
    acknowledgements: 130,
    comments: [],
  },
  {
    id: "a-004",
    title: "New Employee Onboarding",
    description:
      "Welcome to our new team members! The onboarding process will begin next week.",
    content:
      "Orientation sessions cover company culture, tools, and team introductions. Please check your email for invites.",
    department: "HR",
    tags: ["HR"],
    priority: "Low",
    pinned: false,
    unread: false,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    author: "HR Department",
    attachments: [],
    likes: 10,
    reads: 120,
    acknowledgements: 100,
    comments: [],
  },
  {
    id: "a-005",
    title: "Office Closure for Maintenance",
    description:
      "The office will be closed for maintenance on the 15th of next month.",
    content:
      "All employees are expected to work remotely on this day. Normal operations will resume the following day.",
    department: "IT",
    tags: ["IT"],
    priority: "Medium",
    pinned: false,
    unread: false,
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    author: "IT Department",
    attachments: [],
    likes: 8,
    reads: 95,
    acknowledgements: 80,
    comments: [],
  },
];

const BADGE_STYLES = {
  Urgent: { background: COLORS.red, color: COLORS.white },
  High: { background: COLORS.orange, color: COLORS.white },
  Medium: { background: COLORS.yellow, color: COLORS.white },
  Low: { background: COLORS.green, color: COLORS.white },
  HR: { background: COLORS.purple, color: COLORS.white },
  IT: { background: COLORS.green, color: COLORS.white },
  Finance: { background: COLORS.orange, color: COLORS.white },
  Events: { background: COLORS.brandBlue, color: COLORS.white },
};

function Badge({ label }) {
  const style = BADGE_STYLES[label] || { background: COLORS.gray200, color: COLORS.gray900 };
  return (
    <span
      className="badge"
      style={{
        background: style.background,
        color: style.color,
      }}
    >
      {label}
    </span>
  );
}

function SidebarNavItem({ icon, label, isActive, collapsed }) {
  return (
    <button
      className={classNames("sidebar-item", isActive && "active")}
      aria-current={isActive ? "page" : undefined}
    >
      <span className="sidebar-item-icon" aria-hidden="true">{icon}</span>
      <span className="sidebar-item-label" style={{ display: collapsed ? "none" : "inline" }}>{label}</span>
    </button>
  );
}

function useAnnouncementData(initial = SAMPLE_ANNOUNCEMENTS) {
  const [announcements, setAnnouncements] = useState(initial);
  const updateAnnouncement = (id, updater) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, ...updater(a) } : a)));
  };
  return { announcements, setAnnouncements, updateAnnouncement };
}

function AccessibleModal({ isOpen, onClose, title, children, footer }) {
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previouslyFocused.current = document.activeElement;
      const timer = setTimeout(() => {
        const el = dialogRef.current?.querySelector("[data-initial-focus]");
        if (el && el.focus) el.focus();
      }, 0);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
    return undefined;
  }, [isOpen]);

  useKeydown((e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
    if (e.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  useEffect(() => {
    if (!isOpen && previouslyFocused.current) {
      previouslyFocused.current.focus?.();
    }
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" role="presentation" aria-hidden={false}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-modal-title"
        ref={dialogRef}
      >
        <div className="modal-header">
          <h2 id="announcement-modal-title" className="modal-title">{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close" data-initial-focus>
            <Icon.Close />
          </button>
        </div>
        <div className="modal-content">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export default function AnnouncementPage({ isAdmin = false }) {
  const { announcements, updateAnnouncement } = useAnnouncementData();

  // Layout state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Announcement page state
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [priority, setPriority] = useState("All");
  const [sortBy, setSortBy] = useState("Date (newest)");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [selected, setSelected] = useState(null);

  const departments = useMemo(() => ["All", "HR", "IT", "Finance", "Events"], []);
  const priorities = useMemo(() => ["All", "Urgent", "High", "Medium", "Low"], []);
  const sortOptions = ["Date (newest)", "Date (oldest)", "Department", "Priority"];

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const predicate = (a) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        a.title.toLowerCase().includes(normalizedQuery) ||
        a.description.toLowerCase().includes(normalizedQuery);
      const matchesDept = department === "All" || a.department === department;
      const matchesPriority = priority === "All" || (a.priority || a.tags[0]) === priority;
      const matchesUnread = !onlyUnread || a.unread;
      return matchesQuery && matchesDept && matchesPriority && matchesUnread;
    };
    const items = announcements.filter(predicate);
    const sorters = {
      "Date (newest)": (a, b) => new Date(b.date) - new Date(a.date),
      "Date (oldest)": (a, b) => new Date(a.date) - new Date(b.date),
      Department: (a, b) => a.department.localeCompare(b.department),
      Priority: (a, b) => (priorityRank(b) - priorityRank(a)) || (new Date(b.date) - new Date(a.date)),
    };
    const priorityRank = (a) => {
      const p = (a.priority || "").toLowerCase();
      if (p === "urgent") return 4;
      if (p === "high") return 3;
      if (p === "medium") return 2;
      if (p === "low") return 1;
      return 0;
    };
    const sorted = [...items].sort(sorters[sortBy] || sorters["Date (newest)"]);
    // Pinned always on top
    sorted.sort((a, b) => (b.pinned === a.pinned ? 0 : b.pinned ? 1 : -1));
    return sorted;
  }, [announcements, department, onlyUnread, priority, query, sortBy]);

  const recentTopFive = useMemo(() => {
    return [...announcements]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  }, [announcements]);

  const totals = useMemo(() => {
    return announcements.reduce(
      (acc, a) => {
        acc.totalReads += a.reads || 0;
        acc.totalLikes += a.likes || 0;
        acc.totalAcks += a.acknowledgements || 0;
        return acc;
      },
      { totalReads: 0, totalLikes: 0, totalAcks: 0 }
    );
  }, [announcements]);

  const listRef = useRef(null);
  const cardRefs = useRef({});

  const handleCardKeyNav = (e, index) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return;
    e.preventDefault();
    const currentIndex = index;
    const ids = filtered.map((a) => a.id);
    if (e.key === "Enter") {
      const a = announcements.find((x) => x.id === ids[currentIndex]);
      if (a) setSelected(a);
      return;
    }
    const nextIndex = e.key === "ArrowDown" ? Math.min(currentIndex + 1, ids.length - 1) : Math.max(currentIndex - 1, 0);
    const nextId = ids[nextIndex];
    cardRefs.current[nextId]?.focus();
  };

  const handleAcknowledge = (a) => {
    updateAnnouncement(a.id, () => ({
      acknowledgements: (a.acknowledgements || 0) + 1,
      unread: false,
    }));
  };

  const handleToggleLike = (a) => {
    updateAnnouncement(a.id, () => ({ likes: (a.likes || 0) + 1 }));
  };

  const handleToggleBookmark = (a) => {
    updateAnnouncement(a.id, (prev) => ({ bookmarked: !prev.bookmarked }));
  };

  const handleShare = async (a) => {
    const shareText = `${a.title} — ${a.description}`;
    const shareUrl = window.location?.href || "#";
    try {
      if (navigator.share) {
        await navigator.share({ title: a.title, text: shareText, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${a.title} ${shareUrl}`);
        alert("Link copied to clipboard");
      } else {
        alert("Sharing not supported in this browser.");
      }
    } catch (e) {
      // no-op if user cancels
    }
  };

  const handleAddComment = (a, text) => {
    if (!text.trim()) return;
    updateAnnouncement(a.id, () => ({
      comments: [
        ...a.comments,
        { id: `${a.id}-c-${a.comments.length + 1}`, author: "You", text: text.trim(), date: new Date().toISOString() },
      ],
    }));
  };

  return (
    <div className="app-root">
      <style>{globalStyles}</style>
      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* HEADER */}
      <header className="app-header" role="banner">
        <div className="left">
          <button
            className="icon-button"
            aria-label="Toggle navigation menu"
            onClick={() => setSidebarCollapsed((v) => !v)}
          >
            <Icon.Menu />
          </button>
          <div className="brand" aria-label="Company home">
            <Icon.Logo />
            <span className="brand-name">ConnectHub</span>
          </div>
        </div>
        <div className="center">
          <div className="search-input" role="search">
            <Icon.Search />
            <input
              aria-label="Search across portal"
              placeholder="Search..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="right">
          <button className="icon-button" aria-label="Notifications">
            <Icon.Bell />
            <span className="sr-only">Notifications</span>
            <span className="notification-dot" aria-hidden="true" />
          </button>

          <div className="profile-menu">
            <button
              className="profile-button"
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((v) => !v)}
            >
              <img src="https://i.pravatar.cc/40?img=3" alt="User avatar" className="avatar" />
              <span className="profile-name">Jane Doe</span>
            </button>
            {profileMenuOpen && (
              <ul className="profile-dropdown" role="menu" aria-label="Profile options">
                <li role="menuitem"><button>Profile</button></li>
                <li role="menuitem"><button>Settings</button></li>
                <li role="menuitem"><button>Sign out</button></li>
              </ul>
            )}
          </div>
        </div>
      </header>

      {/* BODY LAYOUT */}
      <div className="layout">
        <nav className={classNames("sidebar", sidebarCollapsed && "collapsed")} aria-label="Primary">
          <SidebarNavItem icon={<span>🏠</span>} label="Home" collapsed={sidebarCollapsed} />
          <SidebarNavItem icon={<span>📰</span>} label="Announcements" isActive collapsed={sidebarCollapsed} />
          <SidebarNavItem icon={<span>📄</span>} label="Policies" collapsed={sidebarCollapsed} />
          <SidebarNavItem icon={<span>📅</span>} label="Events" collapsed={sidebarCollapsed} />
          <SidebarNavItem icon={<span>👥</span>} label="Teams" collapsed={sidebarCollapsed} />
          <SidebarNavItem icon={<span>❓</span>} label="Help" collapsed={sidebarCollapsed} />
          <div className="sidebar-footer">
            <button className="collapse-toggle" onClick={() => setSidebarCollapsed((v) => !v)}>
              <Icon.ChevronRight style={{ transform: sidebarCollapsed ? "rotate(180deg)" : undefined }} />
              <span style={{ display: sidebarCollapsed ? "none" : undefined }}>Collapse</span>
            </button>
          </div>
        </nav>

        <main id="main-content" className="content" role="main">
          <div className="page-header">
            <h1 className="page-title">Announcements</h1>
            <div className="page-controls" aria-label="Announcement controls">
              <div className="search-input small">
                <Icon.Search />
                <input
                  aria-label="Search announcements"
                  placeholder="Search title..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="filters">
                <label className="sr-only" htmlFor="dept-filter">Department</label>
                <select id="dept-filter" value={department} onChange={(e) => setDepartment(e.target.value)}>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="prio-filter">Priority</label>
                <select id="prio-filter" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {priorities.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="sort-by">Sort by</label>
                <select id="sort-by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  {sortOptions.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <label className="checkbox">
                  <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} />
                  <span>Unread</span>
                </label>
              </div>
            </div>
          </div>

          <section aria-label="Announcements list" className="cards" ref={listRef}>
            {filtered.map((a, idx) => (
              <article
                key={a.id}
                className={classNames("card", a.pinned && "card-pinned")}
                aria-labelledby={`title-${a.id}`}
                tabIndex={0}
                ref={(el) => (cardRefs.current[a.id] = el)}
                onKeyDown={(e) => handleCardKeyNav(e, idx)}
              >
                <div className="card-status">
                  {a.unread && <span className="unread-dot" title="Unread" aria-label="Unread" />}
                </div>
                <div className="card-main">
                  <header className="card-header">
                    <h2 id={`title-${a.id}`} className="card-title">{a.title}</h2>
                    <div className="card-meta">
                      <span>By {a.author}</span>
                      <span>•</span>
                      <time dateTime={a.date}>{formatDate(a.date)}</time>
                    </div>
                  </header>
                  <p className="card-description">{a.description}</p>
                  <div className="card-badges">
                    {a.pinned && <span className="badge" style={{ background: COLORS.brandBlue, color: COLORS.white }}>Pinned</span>}
                    {a.priority && <Badge label={a.priority} />}
                    <Badge label={a.department} />
                    {a.tags && a.tags.filter((t) => t !== a.department && t !== a.priority).map((t) => (
                      <Badge key={t} label={t} />
                    ))}
                  </div>
                  <div className="card-footer">
                    <div className="card-attachments">
                      {a.attachments?.length > 0 && (
                        <span className="attachment">
                          <Icon.Attachment />
                          <span>{a.attachments[0].name}</span>
                        </span>
                      )}
                    </div>
                    <div className="card-actions">
                      <button className="link" onClick={() => setSelected(a)}>Read More</button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </main>

        {/* RIGHT WIDGETS */}
        <aside className="rightbar" aria-label="Sidebar widgets">
          <div className="widget">
            <h3 className="widget-title">Recent Announcements</h3>
            <ul className="recent-list">
              {recentTopFive.map((r) => (
                <li key={r.id}>
                  <button className="recent-item" onClick={() => setSelected(r)}>
                    <Icon.Dot />
                    <div className="recent-meta">
                      <span className="recent-title">{r.title}</span>
                      <time className="recent-date" dateTime={r.date}>{formatDate(r.date)}</time>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {isAdmin && (
            <div className="widget">
              <h3 className="widget-title">Analytics</h3>
              <ul className="analytics">
                <li><strong>{totals.totalReads.toLocaleString()}</strong> Reads</li>
                <li><strong>{totals.totalLikes.toLocaleString()}</strong> Likes</li>
                <li><strong>{totals.totalAcks.toLocaleString()}</strong> Acknowledgements</li>
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* DETAIL MODAL */}
      <AccessibleModal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title || ""}
      >
        {selected && (
          <div className="detail">
            <div className="detail-meta">
              <div className="meta-left">
                <Badge label={selected.department} />
                {selected.priority && <Badge label={selected.priority} />}
              </div>
              <div className="meta-right">
                <span>By {selected.author}</span>
                <span>•</span>
                <time dateTime={selected.date}>{formatDate(selected.date)}</time>
              </div>
            </div>

            <div className="detail-content">
              <p>{selected.content}</p>
              {selected.attachments?.length > 0 && (
                <div className="attachments-list">
                  <h4>Attachments</h4>
                  <ul>
                    {selected.attachments.map((f) => (
                      <li key={f.name}>
                        <a href={f.url} download>
                          <Icon.Attachment /> <span>{f.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="detail-actions">
              <button className="action" onClick={() => handleAcknowledge(selected)} aria-label="Acknowledge">
                <span className="action-primary">I have read this</span>
              </button>
              <button className="icon-action" onClick={() => handleToggleLike(selected)} aria-label="Like">
                <Icon.Like />
                <span>{selected.likes || 0}</span>
              </button>
              <button className="icon-action" onClick={() => handleToggleBookmark(selected)} aria-label="Bookmark">
                <Icon.Bookmark />
                <span>{selected.bookmarked ? "Saved" : "Save"}</span>
              </button>
              <button className="icon-action" onClick={() => handleShare(selected)} aria-label="Share">
                <Icon.Share />
                <span>Share</span>
              </button>
            </div>

            <div className="detail-stats" aria-label="Engagement summary">
              <div><strong>{(selected.reads || 0).toLocaleString()}</strong> Reads</div>
              <div><strong>{(selected.acknowledgements || 0).toLocaleString()}</strong> Acknowledged</div>
              <div><strong>{(selected.likes || 0).toLocaleString()}</strong> Likes</div>
            </div>

            <CommentsSection
              announcement={selected}
              onAdd={(text) => handleAddComment(selected, text)}
            />
          </div>
        )}
      </AccessibleModal>
    </div>
  );
}

function CommentsSection({ announcement, onAdd }) {
  const [text, setText] = useState("");
  const inputRef = useRef(null);
  return (
    <section className="comments" aria-label="Comments">
      <h4>Comments</h4>
      <ul className="comment-list">
        {announcement.comments.length === 0 && <li className="comment-empty">No comments yet.</li>}
        {announcement.comments.map((c) => (
          <li key={c.id} className="comment-item">
            <div className="comment-avatar" aria-hidden="true">{c.author[0]}</div>
            <div className="comment-body">
              <div className="comment-meta">
                <strong>{c.author}</strong>
                <time dateTime={c.date}>{formatDate(c.date)}</time>
              </div>
              <p>{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="comment-form">
        <label htmlFor="comment-input" className="sr-only">Add a comment</label>
        <textarea
          id="comment-input"
          ref={inputRef}
          rows={3}
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="comment-actions">
          <button
            className="button"
            onClick={() => { onAdd(text); setText(""); inputRef.current?.focus(); }}
          >
            Post
          </button>
        </div>
      </div>
    </section>
  );
}

const globalStyles = `
  :root {
    --brand: ${COLORS.brandBlue};
    --brand-hover: ${COLORS.brandBlueHover};
    --bg: ${COLORS.gray50};
    --panel: ${COLORS.white};
    --muted: ${COLORS.gray500};
    --text: ${COLORS.gray900};
    --border: ${COLORS.gray200};
  }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; }
  body { margin: 0; background: var(--bg); color: var(--text); font-family: Inter, Roboto, "Open Sans", system-ui, -apple-system, Segoe UI, "Helvetica Neue", Arial, sans-serif; }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
  .skip-link { position: absolute; left: -9999px; top: -9999px; }
  .skip-link:focus { left: 12px; top: 12px; background: var(--panel); border: 2px solid var(--brand); padding: 8px 12px; border-radius: 6px; z-index: 10000; }

  .app-root { display: flex; flex-direction: column; min-height: 100vh; }
  .app-header {
    height: 64px;
    background: var(--panel);
    border-bottom: 1px solid var(--border);
    display: grid;
    grid-template-columns: 1fr 2fr 1fr;
    align-items: center;
    gap: 16px;
    padding: 0 16px;
    position: sticky; top: 0; z-index: 100;
  }
  .app-header .left, .app-header .center, .app-header .right { display: flex; align-items: center; gap: 12px; }
  .brand { display: flex; align-items: center; gap: 8px; font-weight: 700; }
  .brand-name { font-size: 18px; }
  .search-input { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: ${COLORS.gray100}; border: 1px solid var(--border); border-radius: 10px; }
  .search-input.small { height: 36px; background: var(--panel); }
  .search-input input { border: 0; outline: none; background: transparent; width: 100%; font-size: 14px; color: var(--text); }
  .icon-button { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); cursor: pointer; }
  .icon-button:hover { background: ${COLORS.gray100}; }
  .notification-dot { position: absolute; width: 8px; height: 8px; background: ${COLORS.red}; border-radius: 9999px; transform: translate(8px, -12px); }
  .profile-menu { position: relative; }
  .profile-button { display: flex; align-items: center; gap: 8px; border: 1px solid var(--border); background: var(--panel); border-radius: 9999px; padding: 4px 10px; cursor: pointer; }
  .avatar { width: 28px; height: 28px; border-radius: 9999px; }
  .profile-name { font-size: 14px; }
  .profile-dropdown { position: absolute; right: 0; top: 44px; background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 6px; list-style: none; margin: 0; min-width: 160px; box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
  .profile-dropdown li button { width: 100%; text-align: left; background: transparent; border: 0; padding: 8px 10px; border-radius: 8px; cursor: pointer; }
  .profile-dropdown li button:hover { background: ${COLORS.gray100}; }

  .layout { display: grid; grid-template-columns: 240px 1fr 320px; gap: 16px; padding: 16px; }
  .sidebar { background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 8px; display: flex; flex-direction: column; height: calc(100vh - 96px); position: sticky; top: 80px; }
  .sidebar.collapsed { width: 72px; grid-column: 1 / 1; }
  .sidebar-item { display: flex; align-items: center; gap: 10px; padding: 10px; border: 0; border-radius: 10px; cursor: pointer; background: transparent; color: var(--text); text-align: left; }
  .sidebar-item:hover, .sidebar-item:focus { background: ${COLORS.gray100}; outline: none; }
  .sidebar-item.active { background: ${COLORS.brandBlueSubtle}; border: 1px solid ${COLORS.brandBlue}; }
  .sidebar-item-icon { width: 20px; text-align: center; }
  .sidebar-footer { margin-top: auto; padding-top: 8px; }
  .collapse-toggle { display: flex; gap: 8px; align-items: center; width: 100%; justify-content: center; border: 1px solid var(--border); border-radius: 10px; background: var(--panel); padding: 8px; cursor: pointer; }

  .content { min-width: 0; }
  .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .page-title { margin: 0; font-size: 24px; }
  .page-controls { display: flex; gap: 10px; align-items: center; }
  .filters { display: flex; gap: 8px; align-items: center; }
  select { border: 1px solid var(--border); background: var(--panel); border-radius: 10px; padding: 8px 10px; font-size: 14px; }
  .checkbox { display: inline-flex; gap: 6px; align-items: center; padding: 4px 8px; border: 1px solid var(--border); border-radius: 10px; background: var(--panel); }

  .cards { display: flex; flex-direction: column; gap: 12px; }
  .card { display: grid; grid-template-columns: 8px 1fr; gap: 12px; background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 12px; }
  .card:focus { outline: 2px solid var(--brand); outline-offset: 2px; }
  .card-pinned { background: ${COLORS.brandBlueSubtle}; }
  .card-status { display: flex; align-items: flex-start; justify-content: center; padding-top: 10px; }
  .unread-dot { width: 10px; height: 10px; background: var(--brand); border-radius: 9999px; }
  .card-header { display: flex; align-items: baseline; gap: 8px; justify-content: space-between; }
  .card-title { margin: 0; font-size: 16px; font-weight: 700; color: ${COLORS.gray900}; }
  .card-meta { display: flex; gap: 6px; align-items: center; color: var(--muted); font-size: 12px; }
  .card-description { margin: 6px 0 8px 0; color: ${COLORS.gray700}; }
  .card-badges { display: flex; gap: 6px; flex-wrap: wrap; }
  .badge { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; font-size: 12px; border-radius: 999px; }
  .card-footer { margin-top: 8px; display: flex; justify-content: space-between; align-items: center; }
  .attachment { display: inline-flex; gap: 6px; align-items: center; color: ${COLORS.gray700}; }
  .link { background: transparent; color: var(--brand); border: 0; padding: 0; cursor: pointer; font-weight: 600; }
  .link:hover { text-decoration: underline; }

  .rightbar { background: transparent; display: flex; flex-direction: column; gap: 16px; position: sticky; top: 80px; height: calc(100vh - 96px); }
  .widget { background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 12px; }
  .widget-title { margin: 0 0 8px 0; font-size: 14px; color: ${COLORS.gray700}; }
  .recent-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  .recent-item { border: 0; background: transparent; text-align: left; width: 100%; display: flex; gap: 10px; align-items: center; padding: 8px; border-radius: 10px; cursor: pointer; }
  .recent-item:hover { background: ${COLORS.gray100}; }
  .recent-meta { display: grid; }
  .recent-title { font-size: 14px; }
  .recent-date { font-size: 12px; color: var(--muted); }
  .analytics { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }

  .modal-backdrop { position: fixed; inset: 0; background: rgba(17,24,39,0.5); display: grid; place-items: center; padding: 20px; z-index: 200; }
  .modal { background: var(--panel); border-radius: 16px; border: 1px solid var(--border); max-width: 840px; width: 100%; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 24px 48px rgba(0,0,0,0.2); }
  .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 12px; border-bottom: 1px solid var(--border); }
  .modal-title { margin: 0; font-size: 18px; }
  .modal-content { padding: 12px; overflow: auto; }
  .modal-footer { border-top: 1px solid var(--border); padding: 10px 12px; background: ${COLORS.gray50}; }

  .detail-meta { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
  .meta-left, .meta-right { display: flex; gap: 8px; align-items: center; color: var(--muted); }
  .detail-content p { margin-top: 0; line-height: 1.6; }
  .attachments-list h4 { margin-bottom: 6px; }
  .attachments-list ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
  .attachments-list a { display: inline-flex; gap: 6px; align-items: center; color: var(--brand); text-decoration: none; }
  .attachments-list a:hover { text-decoration: underline; }

  .detail-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 12px 0; }
  .action { background: var(--brand); border: 1px solid var(--brand); color: white; padding: 8px 12px; border-radius: 10px; cursor: pointer; }
  .action:hover { background: var(--brand-hover); }
  .icon-action { display: inline-flex; gap: 6px; align-items: center; border: 1px solid var(--border); background: var(--panel); padding: 8px 10px; border-radius: 10px; cursor: pointer; }
  .icon-action:hover { background: ${COLORS.gray100}; }
  .action-primary { font-weight: 600; }
  .detail-stats { display: flex; gap: 16px; font-size: 14px; color: ${COLORS.gray700}; }

  .comments { margin-top: 16px; }
  .comment-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .comment-empty { color: var(--muted); font-style: italic; }
  .comment-item { display: grid; grid-template-columns: 32px 1fr; gap: 8px; }
  .comment-avatar { width: 32px; height: 32px; border-radius: 9999px; background: ${COLORS.gray200}; display: grid; place-items: center; font-weight: 700; }
  .comment-meta { display: flex; gap: 8px; align-items: baseline; color: var(--muted); font-size: 12px; }
  .comment-form { display: grid; gap: 8px; margin-top: 8px; }
  .comment-form textarea { width: 100%; border: 1px solid var(--border); border-radius: 10px; padding: 8px; resize: vertical; }
  .comment-actions { display: flex; justify-content: flex-end; }
  .button { background: var(--brand); color: white; border: 1px solid var(--brand); padding: 8px 12px; border-radius: 10px; cursor: pointer; }
  .button:hover { background: var(--brand-hover); }

  @media (max-width: 1200px) {
    .layout { grid-template-columns: 220px 1fr; }
    .rightbar { display: none; }
  }
  @media (max-width: 860px) {
    .app-header { grid-template-columns: auto 1fr auto; }
    .layout { grid-template-columns: 1fr; }
    .sidebar { position: fixed; z-index: 120; left: 16px; top: 80px; height: auto; }
  }
`;

