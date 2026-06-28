// utils/paginate.js
//
// Shared helper for "GET all" endpoints, e.g. GET /api/patients?page=2&limit=10
//
// Reads page/limit from the query string, applies sane defaults and limits,
// and returns everything a controller needs to both query the right slice
// of documents AND build a useful pagination object for the response body.

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function getPagination(query) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

// Builds the pagination metadata returned alongside the data array.
function buildMeta(total, page, limit) {
  return {
    total,                          // total documents matching the query
    page,                           // current page
    limit,                          // page size
    pages: Math.max(Math.ceil(total / limit), 1), // total number of pages
  };
}

module.exports = { getPagination, buildMeta };