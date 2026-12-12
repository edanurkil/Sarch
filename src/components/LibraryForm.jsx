import { useEffect, useState } from "react";
import { collectionStatuses, collectionTypes } from "../interfaces/library.js";

const emptyForm = {
  type: "book",
  title: "",
  creator: "",
  genre: "",
  year: "",
  status: "planned",
  rating: 0,
  notes: "",
  coverUrl: "",
  platform: "",
  length: "",
};

export default function LibraryForm({ item, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setForm(item ? {
      ...emptyForm,
      ...item,
      year: item.year ? String(item.year) : "",
      rating: item.rating || 0,
      length: item.length || "",
    } : emptyForm);
  }, [item]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submitForm(event) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    onSave({
      ...form,
      title,
      creator: form.creator.trim(),
      genre: form.genre.trim(),
      year: form.year ? Number(form.year) : "",
      rating: Number(form.rating),
      length: form.length.trim(),
      notes: form.notes.trim(),
      coverUrl: form.coverUrl.trim(),
    });
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="library-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-heading">
          <div>
            <span className="eyebrow">{item ? "KOLEKSİYONUNU GÜNCELLE" : "KOLEKSİYONUNA EKLE"}</span>
            <h2 id="dialog-title">{item ? "Eser bilgilerini düzenle" : "Yeni bir hikâye ekle"}</h2>
            <p>Okuduklarını, izlediklerini ve sıradakileri tek yerde tut.</p>
          </div>
          <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Pencereyi kapat">×</button>
        </div>
        <form onSubmit={submitForm}>
          <div className="form-grid">
            <div className="form-field">
              <label className="field-label" htmlFor="item-type">Eser türü</label>
              <select id="item-type" name="type" value={form.type} onChange={updateField}>
                {Object.entries(collectionTypes).map(([value, type]) => <option value={value} key={value}>{type.label}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="item-status">Durum</label>
              <select id="item-status" name="status" value={form.status} onChange={updateField}>
                {Object.entries(collectionStatuses).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </div>
          </div>
          <label className="field-label" htmlFor="item-title">Eser adı <span className="required-mark">*</span></label>
          <input id="item-title" name="title" value={form.title} onChange={updateField} placeholder="Örn. Küçük Prens" maxLength={100} autoFocus required />
          <div className="form-grid">
            <div className="form-field">
              <label className="field-label" htmlFor="item-creator">{form.type === "book" ? "Yazar" : form.type === "film" ? "Yönetmen" : "Yaratıcı / yapımcı"}</label>
              <input id="item-creator" name="creator" value={form.creator} onChange={updateField} placeholder="İsim ekle" maxLength={80} />
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="item-genre">Tür / kategori</label>
              <input id="item-genre" name="genre" value={form.genre} onChange={updateField} placeholder="Örn. Bilim kurgu" maxLength={40} />
            </div>
          </div>
          <div className="form-grid form-grid-details">
            <div className="form-field">
              <label className="field-label" htmlFor="item-year">Yayın yılı</label>
              <input id="item-year" name="year" type="number" min="1" max="2100" value={form.year} onChange={updateField} placeholder="2025" />
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="item-length">{form.type === "book" ? "Sayfa sayısı" : form.type === "film" ? "Süre (dakika)" : "Sezon sayısı"}</label>
              <input id="item-length" name="length" value={form.length} onChange={updateField} placeholder={form.type === "book" ? "320 sayfa" : form.type === "film" ? "118 dakika" : "3 sezon"} maxLength={30} />
            </div>
            <div className="form-field">
              <label className="field-label" htmlFor="item-rating">Puanın <span className="optional-label">(0–10)</span></label>
              <div className="rating-input">
                <span aria-hidden="true">★</span>
                <input id="item-rating" name="rating" type="number" min="0" max="10" step="0.5" value={form.rating} onChange={updateField} aria-label="Kişisel puanın, 0 ile 10 arasında" />
                <small>/ 10</small>
              </div>
            </div>
          </div>
          {form.type !== "book" && (
            <label className="field-label" htmlFor="item-platform">İzleme platformu <span className="optional-label">(isteğe bağlı)</span></label>
          )}
          {form.type !== "book" && <input id="item-platform" name="platform" value={form.platform || ""} onChange={updateField} placeholder="Örn. MUBI, Netflix, sinema" maxLength={50} />}
          <label className="field-label" htmlFor="item-notes">Kişisel notların <span className="optional-label">(isteğe bağlı)</span></label>
          <textarea id="item-notes" name="notes" value={form.notes} onChange={updateField} placeholder="Sende nasıl bir iz bıraktı? Hatırlamak istediğin bir şey var mı?" maxLength={500} rows={3} />
          <details className="cover-options">
            <summary>Kapak görseli ekle <span>(isteğe bağlı)</span></summary>
            <label className="field-label" htmlFor="item-cover">Görsel bağlantısı</label>
            <input id="item-cover" name="coverUrl" type="url" value={form.coverUrl} onChange={updateField} placeholder="https://..." />
            <small>Bağlantı eklemezsen eser türüne özel illüstrasyon gösterilir.</small>
          </details>
          <div className="dialog-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>Vazgeç</button>
            <button className="button button-primary" type="submit">{item ? "Değişiklikleri kaydet" : "Koleksiyona ekle"} <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      </section>
    </div>
  );
}
