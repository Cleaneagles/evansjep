import { type Book, publicBooks } from "./book-catalogue.ts";
import { publicPublications } from "./publication-schema.ts";

/**
 * The public JSON sources are themselves disclosure surfaces, not private stores.
 * The rendering projections deliberately filter drafts for fixture acceptance;
 * a real release must reject anything that the projections would conceal.
 */
export function verifyPublicRegisters(publicationInput: unknown, bookInput: unknown, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10);
  const publications = publicPublications(publicationInput, day);
  const books = publicBooks(bookInput, now);

  if (!Array.isArray(publicationInput) || publications.length !== publicationInput.length)
    throw new Error("Public writing register contains an ineligible record.");
  if (!Array.isArray(bookInput) || books.length !== bookInput.length)
    throw new Error("Public book register contains an ineligible record.");

  // The successful schema validation above establishes the input shape.
  const inputBooks = bookInput as Book[];
  if (inputBooks.some(book => book.editions.some(edition => edition.status !== "approved")))
    throw new Error("Public book register contains an unapproved edition.");

  return { publications: publications.length, books: books.length };
}
