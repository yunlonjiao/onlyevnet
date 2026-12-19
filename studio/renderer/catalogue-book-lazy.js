let book = null;

export async function loadCatalogueBook() {
  const load=()=>import('/studio/renderer/catalogue-book.js');
  if (!book) book = await load().catch(()=>load());
  return book;
}

export function catalogueBookData(...args) {
  return book ? book.catalogueBookData(...args) : null;
}

export function mountCatalogueBook(...args) {
  if (book) book.mountCatalogueBook(...args);
}
