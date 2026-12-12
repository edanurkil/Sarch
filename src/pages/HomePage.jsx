import { useMemo, useRef, useState } from "react";
import LibraryCard from "../components/LibraryCard.jsx";
import LibraryForm from "../components/LibraryForm.jsx";
import { collectionStatuses, collectionTypes, formatTypeAction, persistLibrary, readLibrary, todayISO } from "../interfaces/library.js";

const categoryFilters = [
  { id: "all", label: "Tüm koleksiyon" },
  ...Object.entries(collectionTypes).map(([id, value]) => ({ id, label: value.plural })),
];
const sortOptions = [
  { id: "recent", label: "Son eklenen" },
  { id: "title", label: "İsme göre" },
  { id: "rating", label: "Puana göre" },
  { id: "year", label: "Yayın yılı" },
];

export default function HomePage() {
  const [items, setItems] = useState(readLibrary);
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [genreFilter, setGenreFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState("grid");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const importInput = useRef(null);

  const finishedCount = items.filter((item) => item.status === "completed").length;
  const activeCount = items.filter((item) => item.status === "in_progress").length;
  const ratedItems = items.filter((item) => Number(item.rating) > 0);
  const averageRating = ratedItems.length
    ? (ratedItems.reduce((sum, item) => sum + Number(item.rating), 0) / ratedItems.length).toFixed(1)
    : "—";
  const genres = [...new Set(items.map((item) => item.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, "tr"));

  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    const result = items
      .filter((item) => category === "all" || item.type === category)
      .filter((item) => statusFilter === "all" || item.status === statusFilter)
      .filter((item) => genreFilter === "all" || item.genre === genreFilter)
      .filter((item) => !favoritesOnly || item.favorite)
      .filter((item) => !query || [item.title, item.creator, item.genre, item.notes, item.platform]
        .some((value) => value && value.toLocaleLowerCase("tr-TR").includes(query)));

    return result.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title, "tr");
      if (sort === "rating") return Number(b.rating || 0) - Number(a.rating || 0) || a.title.localeCompare(b.title, "tr");
      if (sort === "year") return Number(b.year || 0) - Number(a.year || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [items, category, statusFilter, genreFilter, favoritesOnly, search, sort]);

  const featuredItem = items.find((item) => item.status === "completed" && item.rating >= 9) || items[0];
  const featuredLabel = featuredItem ? `${collectionTypes[featuredItem.type].label} · ${featuredItem.genre || "Senin koleksiyonun"}` : "Sana özel koleksiyon";

  function updateItems(nextItems) {
    setItems(nextItems);
    if (!persistLibrary(nextItems)) {
      setNotice("Arşiv bu cihaza kaydedilemedi. Tarayıcı depolama alanını kontrol et.");
      return false;
    }
    return true;
  }

  function openCreateForm() {
    setEditingItem(null);
    setIsFormOpen(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingItem(null);
  }

  function saveItem(values) {
    let updated;
    if (editingItem) {
      updated = items.map((item) => item.id === editingItem.id ? { ...item, ...values } : item);
    } else {
      updated = [{ ...values, id: crypto.randomUUID(), createdAt: Date.now(), favorite: false }, ...items];
    }
    if (updateItems(updated)) {
      setNotice(editingItem ? "Eser bilgileri güncellendi." : "Yeni eser koleksiyonuna eklendi.");
      closeForm();
    }
  }

  function updateStatus(id, status) {
    const currentItem = items.find((item) => item.id === id);
    if (!currentItem) return;
    const nextItem = { ...currentItem, status };
    if (status === "completed" && !nextItem.finishedAt) nextItem.finishedAt = todayISO();
    updateItems(items.map((item) => item.id === id ? nextItem : item));
  }

  function completeItem(id) {
    updateStatus(id, "completed");
    const item = items.find((entry) => entry.id === id);
    if (item) setNotice(`${item.title} tamamlandı olarak işaretlendi.`);
  }

  function toggleFavorite(id) {
    const updated = items.map((item) => item.id === id ? { ...item, favorite: !item.favorite } : item);
    updateItems(updated);
    const item = updated.find((entry) => entry.id === id);
    if (item) setNotice(item.favorite ? `${item.title} favorilere eklendi.` : `${item.title} favorilerden çıkarıldı.`);
  }

  function deleteItem(id) {
    const item = items.find((entry) => entry.id === id);
    if (!item || !window.confirm(`"${item.title}" eserini koleksiyonundan silmek istiyor musun?`)) return;
    if (updateItems(items.filter((entry) => entry.id !== id))) setNotice(`${item.title} koleksiyonundan kaldırıldı.`);
  }

  function exportCollection() {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sarch-koleksiyon-${todayISO()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Koleksiyon yedek dosyası indirildi.");
  }

  async function importCollection(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed) || parsed.some((item) =>
        !item || typeof item.title !== "string" || !collectionTypes[item.type] || !collectionStatuses[item.status]
      )) throw new TypeError("Dosyada geçerli bir Sarch koleksiyonu bulunamadı.");
      if (!window.confirm(`${parsed.length} eser içe aktarılacak ve mevcut koleksiyonun yerini alacak. Devam edilsin mi?`)) return;
      const normalized = parsed.map((item) => ({ ...item, id: crypto.randomUUID() }));
      if (updateItems(normalized)) setNotice(`${normalized.length} eser içe aktarıldı.`);
    } catch (error) {
      console.error("Koleksiyon içe aktarılamadı:", error);
      setNotice("Dosya okunamadı. Sarch JSON yedeği olduğundan emin ol.");
    }
  }

  function resetFilters() {
    setCategory("all");
    setStatusFilter("all");
    setGenreFilter("all");
    setFavoritesOnly(false);
    setSearch("");
  }

  const today = new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Sarch — self archive">
          <span className="brand-mark"><BrandIcon /></span>
          <span>sarch<span className="brand-period">.</span></span>
        </a>
        <div className="sidebar-label">KİŞİSEL ARŞİVİN</div>
        <nav className="side-nav" aria-label="Koleksiyon görünümleri">
          <button className={`nav-link${category === "all" && !favoritesOnly ? " active" : ""}`} onClick={() => { setCategory("all"); setFavoritesOnly(false); }}>
            <CollectionIcon /><span>Tüm koleksiyon</span><span className="nav-count">{items.length}</span>
          </button>
          {Object.entries(collectionTypes).map(([id, type]) => (
            <button className={`nav-link${category === id && !favoritesOnly ? " active" : ""}`} key={id} onClick={() => { setCategory(id); setFavoritesOnly(false); }}>
              <TypeIcon type={id} /><span>{type.plural}</span><span className="nav-count">{items.filter((item) => item.type === id).length}</span>
            </button>
          ))}
          <span className="sidebar-separator" />
          <button className={`nav-link${statusFilter === "planned" ? " active" : ""}`} onClick={() => { setStatusFilter(statusFilter === "planned" ? "all" : "planned"); setFavoritesOnly(false); }}>
            <BookmarkIcon /><span>Listemde</span><span className="nav-count">{items.filter((item) => item.status === "planned").length}</span>
          </button>
          <button className={`nav-link${statusFilter === "in_progress" ? " active" : ""}`} onClick={() => { setStatusFilter(statusFilter === "in_progress" ? "all" : "in_progress"); setFavoritesOnly(false); }}>
            <ProgressIcon /><span>Devam ettiklerim</span><span className="nav-count">{activeCount}</span>
          </button>
          <button className={`nav-link${favoritesOnly ? " active" : ""}`} onClick={() => { setFavoritesOnly(!favoritesOnly); setCategory("all"); setGenreFilter("all"); setStatusFilter("all"); }}>
            <HeartIcon /><span>Favorilerim</span><span className="nav-count">{items.filter((item) => item.favorite).length}</span>
          </button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="quote-card">
          <span className="quote-mark">“</span>
          <p>Bir hikâye, onu taşıyan kişide yaşamaya devam eder.</p>
          <span className="quote-caption">SENİN KÜÇÜK EVRENİN</span>
          <span className="quote-stars" aria-hidden="true">✦　✧　✦</span>
        </div>
        <div className="sidebar-user">
          <span className="avatar">İ</span>
          <span><strong>Kişisel arşivin</strong><small>{items.length} eser · sadece sana ait</small></span>
          <span className="online-dot" aria-label="Çevrimiçi" />
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Kişisel arşiv</span><span className="breadcrumb-divider">/</span><strong>Koleksiyonum</strong></div>
          <div className="topbar-right">
            <span className="today-label">{today}</span>
            <button className="export-button" onClick={exportCollection} title="Koleksiyonunu yedekle"><ExportIcon /><span>Yedeğini al</span></button>
            <button className="topbar-avatar" aria-label="Profil">İ</button>
          </div>
        </header>

        <div className="page-content">
          <section className="hero">
            <div className="hero-copy">
              <span className="hero-eyebrow"><span className="hero-eyebrow-dot" /> KİTAPLARIN. FİLMLERİN. HİKÂYELERİN.</span>
              <h1>Her hikâyenin<br />bir <span>yeri</span> var.</h1>
              <p>Bitirdiğin, yarım bıraktığın, dönüp dönüp düşündüğün…<br className="desktop-break" /> Sana ait bütün hikâyeler tek bir yerde.</p>
              <button className="hero-button" onClick={() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" })}>
                Koleksiyonunu keşfet <span aria-hidden="true">↓</span>
              </button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <span className="hero-sun" />
              <span className="hero-arc hero-arc-one" />
              <span className="hero-arc hero-arc-two" />
              <span className="hero-book hero-book-back" />
              <span className="hero-book hero-book-front"><span>SARCH<br /><i>self archive<br />hikâyeler burada</i></span></span>
              <span className="hero-sparkle sparkle-one">✳</span>
              <span className="hero-sparkle sparkle-two">✦</span>
              <span className="hero-float-tag">{featuredItem ? `SON FAVORİN · ${featuredItem.title}` : "SANA AİT HİKÂYELER"}</span>
            </div>
            <span className="hero-edition">SELF ARCHIVE <span>·</span> KİŞİSEL KOLEKSİYON</span>
          </section>

          <section className="welcome-row">
            <div>
              <span className="eyebrow">KENDİ HİKÂYE HARİTAN</span>
              <h2>Koleksiyonun, <span className="name-highlight">senin izlerin.</span></h2>
              <p className="page-subtitle">Her kayıt bir anı, her puan kendi yorumun.</p>
            </div>
            <button className="button button-primary add-button" onClick={openCreateForm}><span>＋</span> Eser ekle</button>
          </section>

          <section className="stats-grid" aria-label="Koleksiyon özeti">
            <StatCard icon={<CollectionIcon />} color="violet" eyebrow="KÜTÜPHANENDE" value={items.length} label="Toplam eser" />
            <StatCard icon={<ProgressIcon />} color="amber" eyebrow="YOLCULUKTA" value={activeCount} label="Devam ediyor" />
            <StatCard icon={<CheckIcon />} color="green" eyebrow="GÜZELCE BİTTİ" value={finishedCount} label="Tamamlandı" />
            <StatCard icon={<StarIcon />} color="blue" eyebrow="SENİN PUANIN" value={averageRating} label="Ortalama puanın" />
          </section>

          <section className="collection-panel" id="collection" aria-labelledby="collection-heading">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">HEPSİ BİR ARADA</span>
                <h2 id="collection-heading">{favoritesOnly ? "Favorilerin" : "Koleksiyonun"}</h2>
                <p>{featuredItem ? <>Son sevdiğin: <strong>{featuredItem.title}</strong> <span className="featured-label">· {featuredLabel}</span></> : "Bir sonraki güzel hikâyeni ekle."}</p>
              </div>
              <span className="item-count">{visibleItems.length} <span>{visibleItems.length === 1 ? "eser" : "eser"}</span></span>
            </div>

            <div className="collection-controls">
              <div className="category-tabs" role="tablist" aria-label="Eser türü filtresi">
                {categoryFilters.map((filter) => (
                  <button
                    className={`category-tab${category === filter.id && !favoritesOnly ? " selected" : ""}`}
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={category === filter.id && !favoritesOnly}
                    onClick={() => { setCategory(filter.id); setFavoritesOnly(false); }}
                  >{filter.label}<span>{filter.id === "all" ? items.length : items.filter((item) => item.type === filter.id).length}</span></button>
                ))}
              </div>
              <div className="control-row">
                <label className="search-box">
                  <SearchIcon />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Eser, yazar, tür ara..." aria-label="Koleksiyonda ara" />
                  {search && <button type="button" onClick={() => setSearch("")} aria-label="Aramayı temizle">×</button>}
                </label>
                <label className="select-control"><span className="sr-only">Duruma göre filtrele</span>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Duruma göre filtrele">
                    <option value="all">Tüm durumlar</option>
                    {Object.entries(collectionStatuses).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
                  </select>
                </label>
                <label className="select-control genre-control"><span className="sr-only">Türe göre filtrele</span>
                  <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)} aria-label="Türe göre filtrele">
                    <option value="all">Bütün türler</option>
                    {genres.map((genre) => <option value={genre} key={genre}>{genre}</option>)}
                  </select>
                </label>
                <label className="select-control sort-control"><span className="sr-only">Sıralama</span>
                  <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sıralama">
                    {sortOptions.map((option) => <option value={option.id} key={option.id}>{option.label}</option>)}
                  </select>
                </label>
                <div className="view-switch" aria-label="Görünüm biçimi">
                  <button className={view === "grid" ? "view-selected" : ""} type="button" onClick={() => setView("grid")} aria-label="Izgara görünümü" aria-pressed={view === "grid"}><GridIcon /></button>
                  <button className={view === "list" ? "view-selected" : ""} type="button" onClick={() => setView("list")} aria-label="Liste görünümü" aria-pressed={view === "list"}><ListIcon /></button>
                </div>
              </div>
            </div>

            <div className={`library-grid${view === "list" ? " library-list" : ""}`}>
              {visibleItems.length ? visibleItems.map((item) => (
                <LibraryCard
                  key={item.id}
                  item={item}
                  view={view}
                  onOpen={(selected) => { setEditingItem(selected); setIsFormOpen(true); }}
                  onEdit={openEditForm}
                  onDelete={deleteItem}
                  onFavorite={toggleFavorite}
                  onComplete={completeItem}
                />
              )) : (
                <div className="empty-state">
                  <span className="empty-icon"><StarIcon /></span>
                  <h3>{search || genreFilter !== "all" || statusFilter !== "all" || favoritesOnly ? "Bu filtrelerle eşleşen eser yok." : "Koleksiyonunda henüz bir eser yok."}</h3>
                  <p>{search || genreFilter !== "all" || statusFilter !== "all" || favoritesOnly ? "Aramayı veya filtreleri değiştirip tekrar deneyebilirsin." : "İlk kitabını, filmini veya dizini ekleyerek başla."}</p>
                  <div className="empty-actions">
                    {(search || genreFilter !== "all" || statusFilter !== "all" || favoritesOnly) && <button className="button button-secondary" onClick={resetFilters}>Filtreleri temizle</button>}
                    {!items.length && <button className="button button-primary" onClick={openCreateForm}>＋ İlk eserini ekle</button>}
                  </div>
                </div>
              )}
            </div>
            <div className="panel-footer">
              <span><span className="footer-dot" /> Koleksiyonun otomatik olarak bu cihazda saklanır.</span>
              <button type="button" onClick={() => importInput.current?.click()}><ImportIcon /> Yedekten içe aktar</button>
              <input ref={importInput} className="sr-only" type="file" accept="application/json,.json" onChange={importCollection} />
            </div>
          </section>
          <footer className="page-footer"><span>© {new Date().getFullYear()} sarch.</span><span>Güzel hikâyeler, unutulmayan izler bırakır.</span></footer>
        </div>
      </main>
      {notice && <div className="toast" role="status"><span>✓</span>{notice}<button type="button" onClick={() => setNotice("")} aria-label="Bildirimi kapat">×</button></div>}
      {isFormOpen && <LibraryForm item={editingItem} onClose={closeForm} onSave={saveItem} />}
    </div>
  );
}

function StatCard({ icon, color, eyebrow, value, label }) {
  return <div className="stat-card"><div className="stat-top"><span className={`stat-icon ${color}`}>{icon}</span><span className="stat-trend">{eyebrow}</span></div><span className="stat-number">{value}</span><span className="stat-label">{label}</span></div>;
}

function BrandIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 14.1 9l5.8 2.1-5.8 2.1-2.1 5.8-2.1-5.8L4.1 11.1 9.9 9 12 3.2Z" /><circle cx="18.5" cy="5.5" r="1.2" /></svg>;
}
function CollectionIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5h11.5v13H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM3 6h13.5M7 9h6M7 12h4" /></svg>;
}
function TypeIcon({ type }) {
  if (type === "book") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 4.5a2 2 0 0 1 2-2h10v15h-10a2 2 0 0 1-2-2v-11ZM7 6h5M7 9h5" /></svg>;
  if (type === "film") return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="12" rx="2" /><path d="m8 7 5 3-5 3V7Z" /></svg>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="2" /><path d="M7 3v14m6-14v14M3 7h4m-4 6h4m6-6h4m-4 6h4" /></svg>;
}
function BookmarkIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5h10v14l-5-3-5 3v-14Z" /></svg>;
}
function ProgressIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.5 2" /></svg>;
}
function HeartIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 7.2c0 3.1-7 8-7 8s-7-4.9-7-8a3.7 3.7 0 0 1 7-1.6 3.7 3.7 0 0 1 7 1.6Z" /></svg>;
}
function CheckIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="m6.8 10.1 2.1 2.1 4.4-4.5" /></svg>;
}
function StarIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m10 2.5 2.3 4.7 5.2.8-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.8L10 2.5Z" /></svg>;
}
function SearchIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.7" /><path d="m13 13 4 4" /></svg>;
}
function GridIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="5.5" height="5.5" rx="1" /><rect x="11.5" y="3" width="5.5" height="5.5" rx="1" /><rect x="3" y="11.5" width="5.5" height="5.5" rx="1" /><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" /></svg>;
}
function ListIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5h9M7.5 10h9M7.5 15h9" /><circle cx="3.5" cy="5" r=".7" /><circle cx="3.5" cy="10" r=".7" /><circle cx="3.5" cy="15" r=".7" /></svg>;
}
function ExportIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12.5v-9m-3 3 3-3 3 3M4 11.5v4a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4" /></svg>;
}
function ImportIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9m-3-3 3 3 3-3M4 12.5v3a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3" /></svg>;
}
