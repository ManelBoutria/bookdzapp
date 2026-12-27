// Real book covers come from Open Library (found with the book's ISBN)
const ISBN = {
  "The Stranger": "9780679720201",
  "The Alchemist": "9780062315007",
  "Clean Code": "9780132350884",
  "Python Crash Course": "9781593279288",
  "Deep Learning": "9780262035613",
  "The Little Prince": "9780156012195",
  Matilda: "9780142410370",
  "Atomic Habits": "9780735211292",
};

// 1) the seller's own photo or link, 2) the Open Library cover, 3) nothing (a designed cover is shown)
export function coverUrl(book) {
  const own = book.imageUrl;
  if (own && own.startsWith("data:image/")) return own;
  if (own && own.startsWith("http") && !own.includes("placehold.co")) return own;
  const isbn = ISBN[book.name];
  if (isbn) return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;
  return null;
}
