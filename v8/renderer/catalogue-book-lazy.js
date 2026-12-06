let book = null;

export async function loadCatalogueBook() {
  if (!book) book = await import('/v8/renderer/catalogue-book.js');
  return book;
}

export function catalogueBookData(...args) {
  return book ? book.catalogueBookData(...args) : null;
}

export function mountCatalogueBook(...args) {
  if (book) book.mountCatalogueBook(...args);
}
