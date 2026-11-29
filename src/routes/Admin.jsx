import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase_config";
import {
  collection,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import Link from "next/link";
import Markdown from "react-markdown";

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const Input = ({ label, value, onChange, placeholder, type = "text", disabled = false }) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-uol-charcoal">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className="border border-uol-stone bg-white px-3 py-2 text-sm text-uol-ink placeholder:text-uol-grey focus:border-uol-blue disabled:border-uol-stone disabled:bg-uol-mist disabled:text-uol-grey"
    />
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-uol-charcoal">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-uol-stone bg-white px-3 py-2 text-sm text-uol-ink placeholder:text-uol-grey focus:border-uol-blue"
    >
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  </div>
);

const Checkbox = ({ label, checked, onChange, hint }) => (
  <label className="flex items-start gap-2">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-1 h-4 w-4 accent-uol-blue"
    />
    <span>
      <span className="text-sm font-semibold text-uol-charcoal">{label}</span>
      {hint && <span className="block text-xs text-uol-grey">{hint}</span>}
    </span>
  </label>
);

const Textarea = ({ label, value, onChange, placeholder, rows = 4 }) => (
  <div className="flex flex-col gap-1">
    <label className="text-sm font-semibold text-uol-charcoal">{label}</label>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="border border-uol-stone bg-white px-3 py-2 text-sm text-uol-ink placeholder:text-uol-grey focus:border-uol-blue font-mono"
    />
  </div>
);

const Btn = ({ onClick, children, variant = "primary", disabled = false, type = "button" }) => {
  const base = "px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50";
  const variants = {
    primary: "bg-uol-blue text-white hover:bg-uol-blue-deep",
    danger: "bg-uol-burgundy text-white hover:bg-uol-charcoal",
    ghost: "border border-uol-stone bg-white text-uol-charcoal hover:border-uol-charcoal",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
};

const SectionHeader = ({ title, onAdd }) => (
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-xl font-bold text-uol-blue">{title}</h2>
    {onAdd && <Btn onClick={onAdd}>+ New</Btn>}
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-uol-blue/60 p-4">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-uol-stone bg-white">
      <div className="flex items-center justify-between border-b border-uol-stone px-6 py-4">
        <h3 className="text-lg font-bold text-uol-blue">{title}</h3>
        <button onClick={onClose} className="text-xl leading-none text-uol-grey hover:text-uol-blue">&times;</button>
      </div>
      <div className="px-6 py-4">{children}</div>
    </div>
  </div>
);

const ConfirmModal = ({ message, onConfirm, onCancel }) => (
  <Modal title="Confirm Delete" onClose={onCancel}>
    <p className="mb-6 text-uol-ink">{message}</p>
    <div className="flex gap-3 justify-end">
      <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
      <Btn variant="danger" onClick={onConfirm}>Delete</Btn>
    </div>
  </Modal>
);

// Preview pane for the markdown editor; reuses react-markdown, which the guide
// and event pages already render with.
const MarkdownPreview = ({ content }) => (
  <Markdown>{content || "*No content yet.*"}</Markdown>
);

const StatusBanner = ({ status }) => {
  if (!status) return null;
  const styles = status.type === "error"
    ? "border-l-4 border-uol-pink bg-uol-mist text-uol-burgundy"
    : "border-l-4 border-uol-green bg-uol-mist text-uol-ink";
  return <div role="status" className={`mb-4 px-4 py-2 text-sm ${styles}`}>{status.message}</div>;
};

// ---------------------------------------------------------------------------
// Themes Tab
// ---------------------------------------------------------------------------

const ThemesTab = () => {
  const [themes, setThemes] = useState([]);
  const [loadingThemes, setLoadingThemes] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [status, setStatus] = useState(null);

  const emptyForm = { id: "", title: "", description: "", index: "0", audience: "" };
  const [form, setForm] = useState(emptyForm);

  const refreshThemes = async () => {
    setLoadingThemes(true);
    const snap = await getDocs(collection(db, "themes"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
    setThemes(list);
    setLoadingThemes(false);
  };

  useEffect(() => { refreshThemes(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: "create" });
  };

  const openEdit = (theme) => {
    setForm({
      id: theme.id,
      title: theme.title || "",
      description: theme.description || "",
      index: String(theme.index ?? 0),
      audience: theme.audience || "",
    });
    setModal({ mode: "edit" });
  };

  const handleSave = async () => {
    if (!form.id.trim() || !form.title.trim()) {
      setStatus({ type: "error", message: "Theme ID and Title are required." });
      return;
    }
    try {
      await setDoc(
        doc(db, "themes", form.id.trim()),
        {
          title: form.title.trim(),
          description: form.description.trim(),
          index: parseInt(form.index, 10) || 0,
          audience: form.audience.trim(),
        },
        { merge: true }
      );
      setStatus({ type: "success", message: modal.mode === "create" ? "Theme created." : "Theme updated." });
      setModal(null);
      refreshThemes();
    } catch (e) {
      setStatus({ type: "error", message: e.message });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, "themes", deleteTarget.id));
      setStatus({ type: "success", message: "Theme deleted." });
      setDeleteTarget(null);
      refreshThemes();
    } catch (e) {
      setStatus({ type: "error", message: e.message });
    }
  };

  return (
    <div>
      <StatusBanner status={status} />
      <SectionHeader title="Themes" onAdd={openCreate} />

      {loadingThemes ? (
        <p className="text-sm text-uol-grey">Loading...</p>
      ) : themes.length === 0 ? (
        <p className="text-sm text-uol-grey">No themes found.</p>
      ) : (
        <div className="grid gap-3">
          {themes.map((theme) => (
            <div key={theme.id} className="flex items-start justify-between gap-4 border border-uol-stone bg-white p-4">
              <div>
                <p className="font-semibold text-uol-blue">{theme.title}</p>
                <p className="text-xs text-uol-grey font-mono mt-0.5">ID: {theme.id} · index: {theme.index ?? "—"}</p>
                {theme.audience && <p className="text-xs text-uol-grey mt-0.5">Audience: {theme.audience}</p>}
                {theme.description && <p className="mt-1 line-clamp-2 text-sm text-uol-charcoal">{theme.description}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <Btn variant="ghost" onClick={() => openEdit(theme)}>Edit</Btn>
                <Btn variant="danger" onClick={() => setDeleteTarget(theme)}>Delete</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal.mode === "create" ? "New Theme" : "Edit Theme"} onClose={() => setModal(null)}>
          <div className="flex flex-col gap-4">
            <Input
              label="Theme ID (e.g. intro)"
              value={form.id}
              onChange={(v) => setForm((f) => ({ ...f, id: v }))}
              placeholder="intro"
              disabled={modal.mode === "edit"}
            />
            <Input
              label="Title"
              value={form.title}
              onChange={(v) => setForm((f) => ({ ...f, title: v }))}
              placeholder="Introduction to Data"
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(v) => setForm((f) => ({ ...f, description: v }))}
              placeholder="Theme description..."
            />
            <Input
              label="Index (display order, 0 = primary)"
              type="number"
              value={form.index}
              onChange={(v) => setForm((f) => ({ ...f, index: v }))}
              placeholder="0"
            />
            <Input
              label="Audience (optional)"
              value={form.audience}
              onChange={(v) => setForm((f) => ({ ...f, audience: v }))}
              placeholder="All practitioners"
            />
            <div className="flex gap-3 justify-end pt-2">
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={handleSave}>Save</Btn>
            </div>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmModal
          message={`Delete theme "${deleteTarget.title}" (${deleteTarget.id})? Guides inside it will not be deleted automatically.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Guides Tab
// ---------------------------------------------------------------------------

const GuidesTab = () => {
  const [themes, setThemes] = useState([]);
  const [guides, setGuides] = useState([]);
  const [selectedTheme, setSelectedTheme] = useState("");
  const [loadingThemes, setLoadingThemes] = useState(true);
  const [loadingGuides, setLoadingGuides] = useState(false);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [status, setStatus] = useState(null);
  const [preview, setPreview] = useState(false);

  const emptyForm = { id: "", title: "", description: "", index: "0", audience: "", videoId: "", markdown_content: "" };
  const [form, setForm] = useState(emptyForm);

  // Load themes
  useEffect(() => {
    const load = async () => {
      const snap = await getDocs(collection(db, "themes"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
      setThemes(list);
      setLoadingThemes(false);
      if (list.length > 0) setSelectedTheme(list[0].id);
    };
    load();
  }, []);

  // Load guides when theme changes
  useEffect(() => {
    if (!selectedTheme) return;
    const load = async () => {
      setLoadingGuides(true);
      const snap = await getDocs(collection(db, "themes", selectedTheme, "guides"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
      setGuides(list);
      setLoadingGuides(false);
    };
    load();
  }, [selectedTheme]);

  const refreshGuides = async () => {
    if (!selectedTheme) return;
    setLoadingGuides(true);
    const snap = await getDocs(collection(db, "themes", selectedTheme, "guides"));
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
    setGuides(list);
    setLoadingGuides(false);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setPreview(false);
    setModal({ mode: "create" });
  };

  const openEdit = (guide) => {
    setForm({
      id: guide.id,
      title: guide.title || "",
      description: guide.description || "",
      index: String(guide.index ?? 0),
      audience: guide.audience || "",
      videoId: guide.videoId || "",
      markdown_content: guide.markdown_content || "",
    });
    setPreview(false);
    setModal({ mode: "edit" });
  };

  const handleSave = async () => {
    if (!form.id.trim() || !form.title.trim()) {
      setStatus({ type: "error", message: "Guide ID and Title are required." });
      return;
    }
    try {
      await setDoc(
        doc(db, "themes", selectedTheme, "guides", form.id.trim()),
        {
          title: form.title.trim(),
          description: form.description.trim(),
          index: parseInt(form.index, 10) || 0,
          audience: form.audience.trim(),
          videoId: form.videoId.trim(),
          markdown_content: form.markdown_content,
        },
        { merge: true }
      );
      setStatus({ type: "success", message: modal.mode === "create" ? "Guide created." : "Guide updated." });
      setModal(null);
      refreshGuides();
    } catch (e) {
      setStatus({ type: "error", message: e.message });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDoc(doc(db, "themes", selectedTheme, "guides", deleteTarget.id));
      setStatus({ type: "success", message: "Guide deleted." });
      setDeleteTarget(null);
      refreshGuides();
    } catch (e) {
      setStatus({ type: "error", message: e.message });
    }
  };

  return (
    <div>
      <StatusBanner status={status} />
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-uol-charcoal">Theme</label>
          {loadingThemes ? (
            <p className="text-sm text-uol-grey">Loading...</p>
          ) : (
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className="border border-uol-stone bg-white px-3 py-2 text-sm text-uol-ink placeholder:text-uol-grey focus:border-uol-blue"
              disabled={themes.length === 0}
            >
              {themes.map((t) => (
                <option key={t.id} value={t.id}>{t.title || t.id}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <SectionHeader title="Guides" onAdd={selectedTheme ? openCreate : undefined} />

      {loadingGuides ? (
        <p className="text-sm text-uol-grey">Loading...</p>
      ) : guides.length === 0 ? (
        <p className="text-sm text-uol-grey">No guides found for this theme.</p>
      ) : (
        <div className="grid gap-3">
          {guides.map((guide) => (
            <div key={guide.id} className="flex items-start justify-between gap-4 border border-uol-stone bg-white p-4">
              <div>
                <p className="font-semibold text-uol-blue">{guide.title}</p>
                <p className="text-xs text-uol-grey font-mono mt-0.5">ID: {guide.id} · index: {guide.index ?? "—"}</p>
                {guide.videoId && <p className="text-xs text-uol-grey mt-0.5">Video: {guide.videoId}</p>}
                {guide.description && <p className="mt-1 line-clamp-2 text-sm text-uol-charcoal">{guide.description}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  href={`/guide?guideId=${selectedTheme}_${guide.id}`}
                  target="_blank"
                  className="border border-uol-stone px-4 py-2 text-sm font-semibold text-uol-charcoal transition-colors hover:border-uol-charcoal"
                >
                  View
                </Link>
                <Btn variant="ghost" onClick={() => openEdit(guide)}>Edit</Btn>
                <Btn variant="danger" onClick={() => setDeleteTarget(guide)}>Delete</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal
          title={modal.mode === "create" ? "New Guide" : `Edit Guide: ${form.title}`}
          onClose={() => setModal(null)}
        >
          <div className="flex flex-col gap-4">
            <Input
              label="Guide ID (e.g. lesson1)"
              value={form.id}
              onChange={(v) => setForm((f) => ({ ...f, id: v }))}
              placeholder="lesson1"
              disabled={modal.mode === "edit"}
            />
            <Input
              label="Title"
              value={form.title}
              onChange={(v) => setForm((f) => ({ ...f, title: v }))}
              placeholder="Introduction to Spreadsheets"
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(v) => setForm((f) => ({ ...f, description: v }))}
              placeholder="Short guide description..."
              rows={2}
            />
            <Input
              label="Index (display order)"
              type="number"
              value={form.index}
              onChange={(v) => setForm((f) => ({ ...f, index: v }))}
              placeholder="0"
            />
            <Input
              label="Audience (optional)"
              value={form.audience}
              onChange={(v) => setForm((f) => ({ ...f, audience: v }))}
              placeholder="All practitioners"
            />
            <Input
              label="YouTube Video ID (e.g. dQw4w9WgXcQ)"
              value={form.videoId}
              onChange={(v) => setForm((f) => ({ ...f, videoId: v }))}
              placeholder="dQw4w9WgXcQ"
            />
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-uol-charcoal">Markdown Content</label>
                <button
                  type="button"
                  onClick={() => setPreview((p) => !p)}
                  className="text-xs font-semibold text-uol-blue underline underline-offset-4"
                >
                  {preview ? "Edit" : "Preview"}
                </button>
              </div>
              {preview ? (
                <div className="prose prose-sm min-h-32 max-w-none overflow-auto border border-uol-stone bg-uol-mist p-3">
                  {/* Dynamic import to avoid adding a dep at the top level only for preview */}
                  <MarkdownPreview content={form.markdown_content} />
                </div>
              ) : (
                <textarea
                  value={form.markdown_content}
                  onChange={(e) => setForm((f) => ({ ...f, markdown_content: e.target.value }))}
                  rows={12}
                  placeholder="# Guide Title&#10;&#10;Your markdown content here..."
                  className="border border-uol-stone bg-white px-3 py-2 text-sm text-uol-ink placeholder:text-uol-grey focus:border-uol-blue font-mono"
                />
              )}
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
              <Btn onClick={handleSave}>Save</Btn>
            </div>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmModal
          message={`Delete guide "${deleteTarget.title}" (${deleteTarget.id})?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main Admin page
// ---------------------------------------------------------------------------

const TABS = [
  { id: "themes", label: "Themes" },
  { id: "guides", label: "Guides" },
];

const Admin = () => {
  const { user, userMeta } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("themes");

  if (!user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-28">
        <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to access the admin panel.</p>
      </div>
    );
  }

  if (!userMeta) {
    return <div className="mx-auto max-w-6xl px-4 py-28"><p>Loading...</p></div>;
  }

  if (!userMeta.admin) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-28">
        <p className="border-l-4 border-uol-pink bg-uol-mist px-4 py-3 font-semibold text-uol-burgundy">Access denied. Admin privileges required.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-28">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-uol-blue">Admin Panel</h1>
        <p className="mt-1 text-sm text-uol-grey">Manage themes and guides directly in the browser.</p>
      </div>

      {/* Tab bar */}
      <div className="mb-8 flex gap-1 border-b border-uol-stone">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "-mb-px border border-uol-stone border-b-white bg-white text-uol-blue"
                : "text-uol-charcoal hover:text-uol-blue"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "themes" && <ThemesTab />}
      {activeTab === "guides" && <GuidesTab />}
    </div>
  );
};

export default Admin;
