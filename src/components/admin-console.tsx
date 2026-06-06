"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Edit3,
  FileText,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X
} from "lucide-react";
import {
  categories,
  contentPlan,
  news,
  products,
  seoPages,
  type NewsRecord,
  type ProductRecord,
  type SeoPageRecord
} from "@/lib/site-data";

type ModuleId =
  | "dashboard"
  | "products"
  | "news"
  | "media"
  | "seo"
  | "inquiries"
  | "users"
  | "plan"
  | "settings";

type InquiryRecord = {
  id: string;
  name: string;
  market: string;
  interest: string;
  status: "New" | "Assigned" | "Quoted" | "Follow-up" | "Won" | "Lost";
};

type MediaRecord = {
  id: string;
  title: string;
  type: "Product photo" | "Factory photo" | "Certificate" | "Catalog" | "Video";
  image: string;
  alt: string;
  usage: string;
  status: "Draft" | "Ready" | "Published";
};

type UserRecord = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Sales" | "SEO";
  status: "Active" | "Invited" | "Disabled";
};

type SettingsRecord = {
  id: string;
  name: string;
  value: string;
  group: "Languages" | "Menus" | "Integrations" | "General";
};

type EditableRecord =
  | ProductRecord
  | NewsRecord
  | MediaRecord
  | SeoPageRecord
  | InquiryRecord
  | UserRecord
  | SettingsRecord;

const modules: Array<{ id: ModuleId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "news", label: "News", icon: FileText },
  { id: "media", label: "Media", icon: Image },
  { id: "seo", label: "SEO", icon: Search },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
  { id: "users", label: "Users", icon: Users },
  { id: "plan", label: "Content Plan", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings }
];

const initialInquiries: InquiryRecord[] = [
  {
    id: "RFQ-2026-001",
    name: "Global Parts LLC",
    market: "United States",
    interest: "Brake pads / OEM 04465",
    status: "New"
  },
  {
    id: "RFQ-2026-002",
    name: "Auto Norte",
    market: "Mexico",
    interest: "Suspension program",
    status: "Quoted"
  },
  {
    id: "RFQ-2026-003",
    name: "Korea Parts Hub",
    market: "South Korea",
    interest: "Oxygen sensor sample",
    status: "Follow-up"
  }
];

const initialMedia: MediaRecord[] = [
  {
    id: "media-product-white",
    title: "Product white background",
    type: "Product photo",
    image: "/products/ford-brake-pad.png",
    alt: "MTYSUN auto parts product photo",
    usage: "Product pages",
    status: "Ready"
  },
  {
    id: "media-factory-inspection",
    title: "Factory inspection",
    type: "Factory photo",
    image: "/products/ford-control-arm.png",
    alt: "Quality inspection process",
    usage: "About and quality",
    status: "Ready"
  }
];

const initialUsers: UserRecord[] = [
  { id: "user-admin", name: "Website Admin", email: "admin@mtysun.com", role: "Admin", status: "Active" },
  { id: "user-editor", name: "Content Editor", email: "editor@mtysun.com", role: "Editor", status: "Invited" }
];

const initialSettings: SettingsRecord[] = [
  { id: "setting-languages", name: "Enabled languages", value: "English, Chinese", group: "Languages" },
  { id: "setting-lead-email", name: "Lead notification email", value: "sales@mtysun.com", group: "Integrations" }
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeId(prefix: string, value: string) {
  return `${prefix}-${slugify(value) || Date.now().toString(36)}`;
}

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(key);
  if (!stored) return fallback;

  try {
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

function writeStored<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to localStorage.`, error);
  }
}

function normalizeProducts(rows: ProductRecord[]) {
  const fallbackImages = [
    "/products/ford-brake-pad.png",
    "/products/ford-control-arm.png",
    "/products/ford-oxygen-sensor.png",
    "/products/ford-water-pump.png"
  ];

  return rows.map((product, index) => ({
    ...product,
    image: product.image || fallbackImages[index % fallbackImages.length]
  }));
}

function normalizeNews(rows: NewsRecord[]) {
  const fallbackImages = [
    "/products/ford-control-arm.png",
    "/products/ford-brake-pad.png",
    "/products/ford-water-pump.png"
  ];

  return rows.map((item, index) => ({
    ...item,
    image: item.image || fallbackImages[index % fallbackImages.length]
  }));
}

function normalizeMedia(rows: MediaRecord[]) {
  const fallbackImages = [
    "/products/ford-brake-pad.png",
    "/products/ford-control-arm.png",
    "/products/ford-oxygen-sensor.png"
  ];

  return rows.map((item, index) => ({
    ...item,
    image: item.image || fallbackImages[index % fallbackImages.length]
  }));
}

function readInquiryRows() {
  return readStored("mtysun.inquiries", initialInquiries);
}

export function AdminConsole() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [active, setActive] = useState<ModuleId>("dashboard");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<EditableRecord | null>(null);
  const [toast, setToast] = useState("");
  const [loginError, setLoginError] = useState("");
  const [storageReady, setStorageReady] = useState(false);

  const [productRows, setProductRows] = useState<ProductRecord[]>(products);
  const [newsRows, setNewsRows] = useState<NewsRecord[]>(news);
  const [seoRows, setSeoRows] = useState<SeoPageRecord[]>(seoPages);
  const [inquiryRows, setInquiryRows] = useState<InquiryRecord[]>(initialInquiries);
  const [mediaRows, setMediaRows] = useState<MediaRecord[]>(initialMedia);
  const [userRows, setUserRows] = useState<UserRecord[]>(initialUsers);
  const [settingRows, setSettingRows] = useState<SettingsRecord[]>(initialSettings);

  useEffect(() => {
    setProductRows(normalizeProducts(readStored("mtysun.products", products)));
    setNewsRows(normalizeNews(readStored("mtysun.news", news)));
    setSeoRows(readStored("mtysun.seo", seoPages));
    setInquiryRows(readInquiryRows());
    setMediaRows(normalizeMedia(readStored("mtysun.media", initialMedia)));
    setUserRows(readStored("mtysun.users", initialUsers));
    setSettingRows(readStored("mtysun.settings", initialSettings));
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (storageReady) writeStored("mtysun.products", productRows);
  }, [productRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.news", newsRows);
  }, [newsRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.seo", seoRows);
  }, [seoRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.inquiries", inquiryRows);
  }, [inquiryRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.media", mediaRows);
  }, [mediaRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.users", userRows);
  }, [userRows, storageReady]);
  useEffect(() => {
    if (storageReady) writeStored("mtysun.settings", settingRows);
  }, [settingRows, storageReady]);

  const filteredProducts = useMemo(() => {
    return productRows.filter((product) =>
      `${product.name} ${product.category} ${product.vehicle} ${product.oem}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [productRows, query]);

  useEffect(() => {
    function refreshInquiries() {
      setInquiryRows(readInquiryRows());
    }

    window.addEventListener("mtysun:inquiries-updated", refreshInquiries);
    window.addEventListener("storage", refreshInquiries);
    window.addEventListener("focus", refreshInquiries);

    return () => {
      window.removeEventListener("mtysun:inquiries-updated", refreshInquiries);
      window.removeEventListener("storage", refreshInquiries);
      window.removeEventListener("focus", refreshInquiries);
    };
  }, []);

  const activeLabel = modules.find((module) => module.id === active)?.label ?? "Dashboard";
  const canCreate = !["dashboard", "plan"].includes(active);
  const modalMode = editingRecord ? "Edit" : "New";

  function showSaved(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingRecord(null);
  }

  function startCreate() {
    setEditingRecord(null);
    setModalOpen(true);
  }

  function startEdit(record: EditableRecord) {
    setEditingRecord(record);
    setModalOpen(true);
  }

  function confirmDelete(label: string, onDelete: () => void) {
    if (!window.confirm(`Delete "${label}"? This cannot be undone in this demo data store.`)) {
      return;
    }

    onDelete();
    showSaved("Record deleted.");
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = fieldValue(form, "email");
    const password = fieldValue(form, "password");

    if (email === "admin@mtysun.com" && password === "Mtysun2026") {
      setLoginError("");
      setLoggedIn(true);
      return;
    }

    setLoginError("Please use admin@mtysun.com / Mtysun2026 for this demo.");
  }

  if (!loggedIn) {
    return (
      <main className="login-shell">
        <section className="login-panel">
          <div className="login-card">
              <ShieldCheck color="#d6242f" />
              <h1>MTYSUN CMS</h1>
              <p>Manage products, news, SEO, inquiries, media and publishing workflow.</p>
              <form className="form" style={{ marginTop: 20 }} onSubmit={handleLogin}>
                <input className="input" name="email" defaultValue="admin@mtysun.com" />
                <input className="input" name="password" type="password" defaultValue="Mtysun2026" />
                {loginError && <div className="login-error">{loginError}</div>}
                <button className="btn btn-primary" type="submit">
                  Sign in
                </button>
              </form>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-side">
        <h2>MTYSUN CMS</h2>
        <p style={{ color: "#9ca3af" }}>Advanced website control center</p>
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <button
              className={active === module.id ? "active" : ""}
              key={module.id}
              type="button"
              onClick={() => {
                setActive(module.id);
                closeModal();
              }}
            >
              <Icon size={17} />
              {module.label}
            </button>
          );
        })}
        <button type="button" onClick={() => setLoggedIn(false)}>
          <LogOut size={17} />
          Sign out
        </button>
      </aside>
      <section className="admin-main">
        <div className="admin-top">
          <div>
            <h1>{activeLabel}</h1>
            <p>Role: Admin | Workflow: Draft, Review, Published</p>
          </div>
          {canCreate && (
            <button className="btn btn-primary" type="button" onClick={startCreate}>
              <Plus size={17} />
              New {activeLabel}
            </button>
          )}
        </div>
        {toast && <div className="admin-toast">{toast}</div>}
        {active === "dashboard" && (
          <Dashboard
            productCount={productRows.length}
            articleCount={newsRows.length}
            inquiryCount={inquiryRows.length}
          />
        )}
        {active === "products" && (
          <ProductsAdmin
            query={query}
            setQuery={setQuery}
            products={filteredProducts}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.name, () =>
                setProductRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
        {active === "news" && (
          <NewsAdmin
            rows={newsRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.title, () =>
                setNewsRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
        {active === "media" && (
          <MediaAdmin
            rows={mediaRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.title, () =>
                setMediaRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
        {active === "seo" && (
          <SeoAdmin
            rows={seoRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.path, () =>
                setSeoRows((rows) => rows.filter((item) => item.path !== record.path))
              )
            }
          />
        )}
        {active === "inquiries" && (
          <InquiryAdmin
            rows={inquiryRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.id, () =>
                setInquiryRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
        {active === "users" && (
          <UsersAdmin
            rows={userRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.email, () =>
                setUserRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
        {active === "plan" && <PlanAdmin />}
        {active === "settings" && (
          <SettingsAdmin
            rows={settingRows}
            onEdit={startEdit}
            onDelete={(record) =>
              confirmDelete(record.name, () =>
                setSettingRows((rows) => rows.filter((item) => item.id !== record.id))
              )
            }
          />
        )}
      </section>
      {modalOpen && (
        <CreateModal title={`${modalMode} ${activeLabel}`} onClose={closeModal}>
          {active === "products" && (
            <ProductForm
              initial={editingRecord as ProductRecord | null}
              onSave={(record) => {
                setProductRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`Product ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "news" && (
            <NewsForm
              initial={editingRecord as NewsRecord | null}
              onSave={(record) => {
                setNewsRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`Article ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "media" && (
            <MediaForm
              initial={editingRecord as MediaRecord | null}
              onSave={(record) => {
                setMediaRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`Media record ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "seo" && (
            <SeoForm
              initial={editingRecord as SeoPageRecord | null}
              onSave={(record) => {
                setSeoRows((rows) =>
                  editingRecord
                    ? rows.map((item) =>
                        item.path === (editingRecord as SeoPageRecord).path ? record : item
                      )
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`SEO page ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "inquiries" && (
            <InquiryForm
              initial={editingRecord as InquiryRecord | null}
              onSave={(record) => {
                setInquiryRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`Inquiry ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "users" && (
            <UserForm
              initial={editingRecord as UserRecord | null}
              onSave={(record) => {
                setUserRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`User ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
          {active === "settings" && (
            <SettingsForm
              initial={editingRecord as SettingsRecord | null}
              onSave={(record) => {
                setSettingRows((rows) =>
                  editingRecord
                    ? rows.map((item) => (item.id === record.id ? record : item))
                    : [record, ...rows]
                );
                closeModal();
                showSaved(`Setting ${editingRecord ? "updated" : "created"} and saved locally.`);
              }}
            />
          )}
        </CreateModal>
      )}
    </main>
  );
}

function Dashboard({
  productCount,
  articleCount,
  inquiryCount
}: {
  productCount: number;
  articleCount: number;
  inquiryCount: number;
}) {
  return (
    <>
      <div className="admin-grid">
        <div className="card">
          <h3>{productCount}</h3>
          <p>Products</p>
        </div>
        <div className="card">
          <h3>{articleCount}</h3>
          <p>Articles</p>
        </div>
        <div className="card">
          <h3>{inquiryCount}</h3>
          <p>Inquiries</p>
        </div>
        <div className="card">
          <h3>92</h3>
          <p>SEO score target</p>
        </div>
      </div>
      <div className="card" style={{ marginTop: 18 }}>
        <h2>Editorial queue</h2>
        <p>
          Newly added CMS records are saved to browser localStorage for demo use. In production,
          these same forms should submit to Directus, Strapi or a custom database API.
        </p>
      </div>
    </>
  );
}

function ProductsAdmin({
  query,
  setQuery,
  products: rows,
  onEdit,
  onDelete
}: {
  query: string;
  setQuery: (value: string) => void;
  products: ProductRecord[];
  onEdit: (record: ProductRecord) => void;
  onDelete: (record: ProductRecord) => void;
}) {
  return (
    <>
      <input
        className="input"
        placeholder="Search product, category, OEM or vehicle"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        style={{ marginBottom: 16 }}
      />
      <table className="table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Product</th>
            <th>Category</th>
            <th>OEM</th>
            <th>Vehicle</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((product) => (
            <tr key={product.id}>
              <td>
                <img src={product.image} alt={product.name} className="admin-product-thumb" />
              </td>
              <td>{product.name}</td>
              <td>{product.category}</td>
              <td>{product.oem}</td>
              <td>{product.vehicle}</td>
              <td>
                <span className={product.status === "Draft" ? "status status-draft" : "status"}>
                  {product.status}
                </span>
              </td>
              <td>
                <ActionButtons onEdit={() => onEdit(product)} onDelete={() => onDelete(product)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function NewsAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: NewsRecord[];
  onEdit: (record: NewsRecord) => void;
  onDelete: (record: NewsRecord) => void;
}) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Image</th>
          <th>Title</th>
          <th>Tag</th>
          <th>Date</th>
          <th>SEO</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => (
          <tr key={item.id}>
            <td>
              <img src={item.image} alt={item.title} className="admin-product-thumb" />
            </td>
            <td>{item.title}</td>
            <td>{item.tag}</td>
            <td>{item.date}</td>
            <td>
              <span className="status">Ready</span>
            </td>
            <td>
              <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MediaAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: MediaRecord[];
  onEdit: (record: MediaRecord) => void;
  onDelete: (record: MediaRecord) => void;
}) {
  return (
    <div className="grid-4">
      {rows.map((item) => (
        <div className="card" key={item.id}>
          <img src={item.image} alt={item.alt || item.title} className="media-card-image" />
          <h3>{item.title}</h3>
          <p>{item.type}</p>
          <p>{item.alt}</p>
          <span className={item.status === "Draft" ? "status status-draft" : "status"}>
            {item.status}
          </span>
          <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />
        </div>
      ))}
    </div>
  );
}

function SeoAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: SeoPageRecord[];
  onEdit: (record: SeoPageRecord) => void;
  onDelete: (record: SeoPageRecord) => void;
}) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Path</th>
          <th>Title</th>
          <th>Description</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((page) => (
          <tr key={page.path}>
            <td>{page.path}</td>
            <td>{page.title}</td>
            <td>{page.description}</td>
            <td>
              <ActionButtons onEdit={() => onEdit(page)} onDelete={() => onDelete(page)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function InquiryAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: InquiryRecord[];
  onEdit: (record: InquiryRecord) => void;
  onDelete: (record: InquiryRecord) => void;
}) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Buyer</th>
          <th>Market</th>
          <th>Interest</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td>
            <td>{item.name}</td>
            <td>{item.market}</td>
            <td>{item.interest}</td>
            <td>
              <span className="status">{item.status}</span>
            </td>
            <td>
              <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function UsersAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: UserRecord[];
  onEdit: (record: UserRecord) => void;
  onDelete: (record: UserRecord) => void;
}) {
  return (
    <div className="grid-3">
      {rows.map((user) => (
        <div className="card" key={user.id}>
          <Users />
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          <p>
            {user.role} | {user.status}
          </p>
          <ActionButtons onEdit={() => onEdit(user)} onDelete={() => onDelete(user)} />
        </div>
      ))}
    </div>
  );
}

function PlanAdmin() {
  return (
    <div className="grid-3">
      {contentPlan.map((phase) => (
        <div className="card" key={phase.phase}>
          <span className="tag">{phase.phase}</span>
          <h3>{phase.title}</h3>
          {phase.actions.map((action) => (
            <p key={action}>- {action}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

function SettingsAdmin({
  rows,
  onEdit,
  onDelete
}: {
  rows: SettingsRecord[];
  onEdit: (record: SettingsRecord) => void;
  onDelete: (record: SettingsRecord) => void;
}) {
  return (
    <div className="grid-3">
      {rows.map((item) => (
        <div className="card" key={item.id}>
          <Settings />
          <h3>{item.name}</h3>
          <p>{item.value}</p>
          <span className="tag">{item.group}</span>
          <ActionButtons onEdit={() => onEdit(item)} onDelete={() => onDelete(item)} />
        </div>
      ))}
    </div>
  );
}

function ActionButtons({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="admin-actions">
      <button className="btn btn-compact" type="button" onClick={onEdit}>
        <Edit3 size={15} />
        Edit
      </button>
      <button className="btn btn-compact btn-danger" type="button" onClick={onDelete}>
        <Trash2 size={15} />
        Delete
      </button>
    </div>
  );
}

function CreateModal({
  title,
  children,
  onClose
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-panel">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function fieldValue(form: HTMLFormElement, name: string) {
  return String(new FormData(form).get(name) ?? "").trim();
}

function ImageUploadField({
  id,
  label,
  preview,
  hint,
  onChange
}: {
  id: string;
  label: string;
  preview: string;
  hint: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="upload-field">
      <img src={preview} alt={`${label} preview`} className="upload-preview" />
      <div>
        <label className="upload-label" htmlFor={id}>
          {label}
        </label>
        <input
          id={id}
          className="input"
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onChange}
        />
        <p>{hint}</p>
      </div>
    </div>
  );
}

function ProductForm({
  initial,
  onSave
}: {
  initial: ProductRecord | null;
  onSave: (record: ProductRecord) => void;
}) {
  const [imagePreview, setImagePreview] = useState(initial?.image ?? "/products/ford-brake-pad.png");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = fieldValue(form, "name");

    onSave({
      id: initial?.id ?? makeId("product", name),
      name,
      category: fieldValue(form, "category"),
      brand: fieldValue(form, "brand") || "MTYSUN",
      vehicle: fieldValue(form, "vehicle"),
      oem: fieldValue(form, "oem"),
      image: imagePreview,
      status: fieldValue(form, "status") as ProductRecord["status"],
      featured: fieldValue(form, "featured") === "yes",
      description: fieldValue(form, "description")
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <ImageUploadField
        id="product-image"
        label="Upload product image"
        preview={imagePreview}
        onChange={handleImageChange}
        hint="Recommended: square product photo, light background, no logo watermark."
      />
      <input className="input" name="name" placeholder="Product name" defaultValue={initial?.name} required />
      <div className="form-grid">
        <select className="input" name="category" defaultValue={initial?.category ?? categories[0]}>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        <input className="input" name="brand" placeholder="Brand" defaultValue={initial?.brand ?? "MTYSUN"} />
      </div>
      <div className="form-grid">
        <input
          className="input"
          name="vehicle"
          placeholder="Vehicle application"
          defaultValue={initial?.vehicle}
          required
        />
        <input className="input" name="oem" placeholder="OEM number" defaultValue={initial?.oem} required />
      </div>
      <textarea
        className="input textarea"
        name="description"
        placeholder="Description"
        defaultValue={initial?.description}
        required
      />
      <div className="form-grid">
        <select className="input" name="status" defaultValue={initial?.status ?? "Draft"}>
          <option>Draft</option>
          <option>Review</option>
          <option>Published</option>
        </select>
        <select className="input" name="featured" defaultValue={initial?.featured ? "yes" : "no"}>
          <option value="no">Normal product</option>
          <option value="yes">Featured product</option>
        </select>
      </div>
      <button className="btn btn-primary" type="submit">
        {initial ? "Update product" : "Save product"}
      </button>
    </form>
  );
}

function NewsForm({
  initial,
  onSave
}: {
  initial: NewsRecord | null;
  onSave: (record: NewsRecord) => void;
}) {
  const [imagePreview, setImagePreview] = useState(initial?.image ?? "/products/ford-control-arm.png");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = fieldValue(form, "title");

    onSave({
      id: initial?.id ?? makeId("article", title),
      title,
      tag: fieldValue(form, "tag"),
      date: fieldValue(form, "date"),
      image: imagePreview,
      excerpt: fieldValue(form, "excerpt")
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <ImageUploadField
        id="news-image"
        label="Upload news cover image"
        preview={imagePreview}
        onChange={handleImageChange}
        hint="Recommended: 16:9 or 4:3 image for news cards and article header."
      />
      <input className="input" name="title" placeholder="Article title" defaultValue={initial?.title} required />
      <div className="form-grid">
        <select className="input" name="tag" defaultValue={initial?.tag ?? "Company"}>
          <option>Company</option>
          <option>Insight</option>
          <option>Quality</option>
          <option>Product</option>
        </select>
        <input className="input" name="date" type="date" defaultValue={initial?.date ?? "2026-06-01"} required />
      </div>
      <textarea className="input textarea" name="excerpt" placeholder="Excerpt" defaultValue={initial?.excerpt} required />
      <button className="btn btn-primary" type="submit">
        {initial ? "Update article" : "Save article"}
      </button>
    </form>
  );
}

function MediaForm({
  initial,
  onSave
}: {
  initial: MediaRecord | null;
  onSave: (record: MediaRecord) => void;
}) {
  const [imagePreview, setImagePreview] = useState(initial?.image ?? "/products/ford-brake-pad.png");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = fieldValue(form, "title");

    onSave({
      id: initial?.id ?? makeId("media", title),
      title,
      type: fieldValue(form, "type") as MediaRecord["type"],
      image: imagePreview,
      alt: fieldValue(form, "alt"),
      usage: fieldValue(form, "usage"),
      status: fieldValue(form, "status") as MediaRecord["status"]
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <ImageUploadField
        id="media-image"
        label="Upload media file preview"
        preview={imagePreview}
        onChange={handleImageChange}
        hint="Recommended: product, factory, certificate or catalog preview image."
      />
      <input className="input" name="title" placeholder="Media title" defaultValue={initial?.title} required />
      <div className="form-grid">
        <select className="input" name="type" defaultValue={initial?.type ?? "Product photo"}>
          <option>Product photo</option>
          <option>Factory photo</option>
          <option>Certificate</option>
          <option>Catalog</option>
          <option>Video</option>
        </select>
        <select className="input" name="status" defaultValue={initial?.status ?? "Draft"}>
          <option>Draft</option>
          <option>Ready</option>
          <option>Published</option>
        </select>
      </div>
      <input className="input" name="alt" placeholder="Alt text" defaultValue={initial?.alt} required />
      <input className="input" name="usage" placeholder="Usage page" defaultValue={initial?.usage} required />
      <button className="btn btn-primary" type="submit">
        {initial ? "Update media" : "Save media"}
      </button>
    </form>
  );
}

function SeoForm({
  initial,
  onSave
}: {
  initial: SeoPageRecord | null;
  onSave: (record: SeoPageRecord) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    onSave({
      path: fieldValue(form, "path"),
      title: fieldValue(form, "title"),
      description: fieldValue(form, "description")
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <input
        className="input"
        name="path"
        placeholder="/en/products/brake-system"
        defaultValue={initial?.path}
        required
      />
      <input className="input" name="title" placeholder="SEO title" defaultValue={initial?.title} required />
      <textarea
        className="input textarea"
        name="description"
        placeholder="SEO description"
        defaultValue={initial?.description}
        required
      />
      <button className="btn btn-primary" type="submit">
        {initial ? "Update SEO page" : "Save SEO page"}
      </button>
    </form>
  );
}

function InquiryForm({
  initial,
  onSave
}: {
  initial: InquiryRecord | null;
  onSave: (record: InquiryRecord) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    onSave({
      id: fieldValue(form, "id") || initial?.id || `RFQ-${Date.now().toString().slice(-6)}`,
      name: fieldValue(form, "name"),
      market: fieldValue(form, "market"),
      interest: fieldValue(form, "interest"),
      status: fieldValue(form, "status") as InquiryRecord["status"]
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <input className="input" name="id" placeholder="RFQ ID, optional" defaultValue={initial?.id} />
      <input className="input" name="name" placeholder="Buyer or company" defaultValue={initial?.name} required />
      <div className="form-grid">
        <input className="input" name="market" placeholder="Market" defaultValue={initial?.market} required />
        <select className="input" name="status" defaultValue={initial?.status ?? "New"}>
          <option>New</option>
          <option>Assigned</option>
          <option>Quoted</option>
          <option>Follow-up</option>
          <option>Won</option>
          <option>Lost</option>
        </select>
      </div>
      <textarea
        className="input textarea"
        name="interest"
        placeholder="Product interest"
        defaultValue={initial?.interest}
        required
      />
      <button className="btn btn-primary" type="submit">
        {initial ? "Update inquiry" : "Save inquiry"}
      </button>
    </form>
  );
}

function UserForm({
  initial,
  onSave
}: {
  initial: UserRecord | null;
  onSave: (record: UserRecord) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = fieldValue(form, "email");

    onSave({
      id: initial?.id ?? makeId("user", email),
      name: fieldValue(form, "name"),
      email,
      role: fieldValue(form, "role") as UserRecord["role"],
      status: fieldValue(form, "status") as UserRecord["status"]
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <input className="input" name="name" placeholder="Full name" defaultValue={initial?.name} required />
      <input className="input" name="email" type="email" placeholder="Email" defaultValue={initial?.email} required />
      <div className="form-grid">
        <select className="input" name="role" defaultValue={initial?.role ?? "Editor"}>
          <option>Admin</option>
          <option>Editor</option>
          <option>Sales</option>
          <option>SEO</option>
        </select>
        <select className="input" name="status" defaultValue={initial?.status ?? "Invited"}>
          <option>Active</option>
          <option>Invited</option>
          <option>Disabled</option>
        </select>
      </div>
      <button className="btn btn-primary" type="submit">
        {initial ? "Update user" : "Save user"}
      </button>
    </form>
  );
}

function SettingsForm({
  initial,
  onSave
}: {
  initial: SettingsRecord | null;
  onSave: (record: SettingsRecord) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = fieldValue(form, "name");

    onSave({
      id: initial?.id ?? makeId("setting", name),
      name,
      value: fieldValue(form, "value"),
      group: fieldValue(form, "group") as SettingsRecord["group"]
    });
  }

  return (
    <form className="form admin-form" onSubmit={submit}>
      <input className="input" name="name" placeholder="Setting name" defaultValue={initial?.name} required />
      <input className="input" name="value" placeholder="Value" defaultValue={initial?.value} required />
      <select className="input" name="group" defaultValue={initial?.group ?? "General"}>
        <option>Languages</option>
        <option>Menus</option>
        <option>Integrations</option>
        <option>General</option>
      </select>
      <button className="btn btn-primary" type="submit">
        {initial ? "Update setting" : "Save setting"}
      </button>
    </form>
  );
}
