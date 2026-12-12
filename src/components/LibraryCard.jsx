import { collectionStatuses, collectionTypes } from "../interfaces/library.js";

export default function LibraryCard({ item, view, onOpen, onEdit, onDelete, onFavorite, onComplete }) {
  const type = collectionTypes[item.type] || collectionTypes.book;
  const status = item.status === "completed"
    ? (item.type === "book" ? "Okundu" : "İzlendi")
    : collectionStatuses[item.status] || collectionStatuses.planned;
  const tone = item.coverTone || item.type;

  return (
    <article className={`library-card${view === "list" ? " library-card-list" : ""}`}>
      <div className={`poster poster-${tone}`}>
        <div className="poster-art" aria-hidden="true">
          <span className="poster-orbit orbit-one" />
          <span className="poster-orbit orbit-two" />
          <span className="poster-kicker">{type.label} <span>·</span> {item.year || "KOLEKSİYON"}</span>
          <span className="poster-title">{item.title}</span>
          <span className="poster-creator">{item.creator || "SARCH KOLEKSİYONU"}</span>
          <span className="poster-emblem">{item.type === "book" ? "✳" : item.type === "film" ? "◉" : "✦"}</span>
        </div>
        {item.coverUrl && (
          <img
            src={item.coverUrl}
            alt={`${item.title} kapak görseli`}
            loading="lazy"
            onError={(event) => { event.currentTarget.style.display = "none"; }}
          />
        )}
        <span className={`status-pill status-${item.status}`}>{status}</span>
        <button
          className={`favorite-button${item.favorite ? " is-favorite" : ""}`}
          type="button"
          onClick={(event) => { event.stopPropagation(); onFavorite(item.id); }}
          aria-label={item.favorite ? `${item.title} favorilerden çıkar` : `${item.title} favorilere ekle`}
          aria-pressed={Boolean(item.favorite)}
        >{item.favorite ? "♥" : "♡"}</button>
        <span className="poster-type">{type.label}</span>
      </div>
      <div className="card-content">
        <div className="card-heading">
          <div className="card-title-wrap">
            <h3><button className="card-title-button" type="button" onClick={() => onOpen(item)}>{item.title}</button></h3>
            <p>{item.creator || "Yaratıcı bilgisi eklenmemiş"}{item.year ? ` · ${item.year}` : ""}</p>
          </div>
          <div className="card-rating" aria-label={item.rating ? `${item.rating} üzerinden 10 puan` : "Henüz puanlanmadı"}>
            <span>★</span> {item.rating ? <strong>{Number(item.rating).toLocaleString("tr-TR")}</strong> : <small>–</small>}
          </div>
        </div>
        {item.notes && <p className="card-note">{item.notes}</p>}
        <div className="card-bottom">
          <div className="card-tags">
            {item.genre && <span className="genre-chip">{item.genre}</span>}
            {item.length && <span className="length-label">{item.length}</span>}
            {item.platform && <span className="length-label">{item.platform}</span>}
          </div>
          <div className="card-actions">
            <button className="card-action" type="button" onClick={(event) => { event.stopPropagation(); onEdit(item); }} aria-label={`${item.title} bilgisini düzenle`} title="Düzenle">
              <EditIcon />
            </button>
            <button className="card-action card-delete" type="button" onClick={(event) => { event.stopPropagation(); onDelete(item.id); }} aria-label={`${item.title} koleksiyondan sil`} title="Sil">
              <TrashIcon />
            </button>
          </div>
        </div>
        {item.status !== "completed" && (
          <button
            className="quick-complete"
            type="button"
            onClick={(event) => { event.stopPropagation(); onComplete(item.id); }}
          >{type.action}<span aria-hidden="true"> ↗</span></button>
        )}
      </div>
    </article>
  );
}

function EditIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.9 4.1 3 3M4 16l3.4-.7 8.9-8.9a1.8 1.8 0 0 0-2.6-2.6l-8.9 8.9L4 16Z" /></svg>;
}

function TrashIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2m2.5 0-.7 10H6.2L5.5 6m3 3v4m3-4v4" /></svg>;
}
