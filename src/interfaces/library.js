export const collectionTypes = {
  book: { label: "Kitap", plural: "Kitaplar", action: "Okudum", icon: "book" },
  film: { label: "Film", plural: "Filmler", action: "İzledim", icon: "film" },
  series: { label: "Dizi", plural: "Diziler", action: "İzledim", icon: "series" },
};

export const collectionStatuses = {
  planned: "Listemde",
  in_progress: "Devam ediyor",
  completed: "Tamamlandı",
  paused: "Ara verdim",
  dropped: "Yarım bıraktım",
};

export const starterItems = [
  { id: "sample-1", type: "book", title: "Gece Yarısı Kütüphanesi", creator: "Matt Haig", genre: "Roman", year: 2020, status: "completed", rating: 9, notes: "İkinci şanslar ve seçmediğimiz hayatlar üzerine sıcacık bir hikâye.", coverTone: "midnight", createdAt: 8 },
  { id: "sample-2", type: "film", title: "Before Sunrise", creator: "Richard Linklater", genre: "Romantik", year: 1995, status: "completed", rating: 9, notes: "Viyana sokaklarında geçen, diyaloglarıyla akılda kalan bir gece.", coverTone: "sunrise", createdAt: 7 },
  { id: "sample-3", type: "series", title: "The Bear", creator: "Christopher Storer", genre: "Dram", year: 2022, status: "in_progress", rating: 8, notes: "Kaotik mutfak temposu ve karakterleri inanılmaz.", coverTone: "bear", createdAt: 6 },
  { id: "sample-4", type: "book", title: "Dune", creator: "Frank Herbert", genre: "Bilim kurgu", year: 1965, status: "planned", rating: 0, notes: "Sıradaki büyük bilim kurgu yolculuğum.", coverTone: "dune", createdAt: 5 },
  { id: "sample-5", type: "film", title: "Past Lives", creator: "Celine Song", genre: "Dram", year: 2023, status: "planned", rating: 0, notes: "", coverTone: "pastlives", createdAt: 4 },
  { id: "sample-6", type: "series", title: "Severance", creator: "Dan Erickson", genre: "Bilim kurgu", year: 2022, status: "completed", rating: 10, notes: "Finalden sonra üzerine uzun uzun düşündüm.", coverTone: "severance", createdAt: 3 },
  { id: "sample-7", type: "book", title: "Kürk Mantolu Madonna", creator: "Sabahattin Ali", genre: "Klasik", year: 1943, status: "paused", rating: 0, notes: "Sakin bir hafta sonuna sakladım.", coverTone: "madonna", createdAt: 2 },
  { id: "sample-8", type: "film", title: "Spirited Away", creator: "Hayao Miyazaki", genre: "Animasyon", year: 2001, status: "completed", rating: 10, notes: "Her izleyişimde yeni bir ayrıntı yakalıyorum.", coverTone: "spirited", createdAt: 1 },
];

const storageKey = "izlek.library.v1";

export function readLibrary() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === null) return starterItems;
    const items = JSON.parse(stored);
    if (!Array.isArray(items)) throw new TypeError("Arşiv verisi bir liste olmalı.");
    return items.filter((item) =>
      item && typeof item.id === "string" && typeof item.title === "string" &&
      collectionTypes[item.type] && collectionStatuses[item.status]
    );
  } catch (error) {
    console.error("Arşiv yüklenemedi:", error);
    return starterItems;
  }
}

export function persistLibrary(items) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error("Arşiv kaydedilemedi:", error);
    return false;
  }
}

export function formatTypeAction(type) {
  return collectionTypes[type]?.action || "Tamamlandı";
}

export function todayISO() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
