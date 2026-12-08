import axiosConfig from "./axios.config";
import { getAppToken } from "./tokenStorage";

const USERS_PAGE_SIZE = 100;
const MAX_USER_PAGES = 1000;

export async function getUsers(page = 1, limit = 10, searchTerm = '') {
  const token = getAppToken();
  if (!token) throw new Error('Non authentifié');

  const params = { page, limit };
  if (searchTerm) params.search = searchTerm;
  const response = await axiosConfig.get(
    `/servicecitoyen/citizens`,
    {
      params,
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  const outer = response.data || {};
  const payload = outer.data ?? outer;
  const users = Array.isArray(payload)
    ? payload
    : [payload.citizens, payload.users, payload.items, payload.results, payload.data, outer.citizens, outer.users, outer.items, outer.results]
      .find(Array.isArray);

  if (!users) {
    throw new Error('Format de réponse inattendu pour la liste des utilisateurs.');
  }

  const metadata = typeof payload === "object" && !Array.isArray(payload) ? payload : outer;
  const pagination = metadata.pagination || outer.pagination || {};
  const totalValue = metadata.total ?? metadata.count ?? pagination.total ?? outer.total;
  const total = Number(totalValue ?? users.length);
  const totalPagesValue =
    metadata.totalPages ??
    metadata.total_pages ??
    pagination.totalPages ??
    pagination.total_pages ??
    outer.totalPages ??
    outer.total_pages;
  const totalPages = Number(totalPagesValue ?? Math.ceil(total / limit));
  const hasMoreValue =
    metadata.hasMore ??
    metadata.has_more ??
    pagination.hasMore ??
    pagination.has_more ??
    outer.hasMore ??
    outer.has_more;

  return {
    users,
    page: Number(metadata.page ?? pagination.page ?? outer.page ?? page),
    limit: Number(metadata.limit ?? metadata.pageSize ?? pagination.limit ?? outer.limit ?? limit),
    total,
    totalPages,
    hasMore: typeof hasMoreValue === "boolean"
      ? hasMoreValue
      : totalPagesValue !== undefined
        ? page < totalPages
        : totalValue !== undefined
          ? page * limit < total
          : users.length === limit,
  };
}

export async function getAllUsers() {
  const allUsers = [];
  const seenUserIds = new Set();

  for (let page = 1; page <= MAX_USER_PAGES; page += 1) {
    const result = await getUsers(page, USERS_PAGE_SIZE);
    if (result.hasMore && result.users.length === 0) {
      throw new Error('La pagination de la liste des utilisateurs est incohérente.');
    }

    let newUsersOnPage = 0;
    for (const user of result.users) {
      const userId = user.user_id ?? user.id ?? user.id_citizen ?? user.email ?? user.user_email ?? JSON.stringify(user);
      if (seenUserIds.has(String(userId))) continue;
      seenUserIds.add(String(userId));
      allUsers.push(user);
      newUsersOnPage += 1;
    }

    if (!result.hasMore) return allUsers;
    if (newUsersOnPage === 0) {
      throw new Error('La pagination de la liste des utilisateurs ne progresse pas.');
    }
  }

  throw new Error(`La liste des utilisateurs dépasse la limite de ${MAX_USER_PAGES} pages.`);
}