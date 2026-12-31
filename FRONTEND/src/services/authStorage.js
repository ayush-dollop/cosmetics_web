const TOKEN_KEY = "accessToken";
const USER_KEY = "user";

const readUser = (storage) => {
  try {
    return JSON.parse(storage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export const getStoredToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
  if (localStorage.getItem(TOKEN_KEY)) return readUser(localStorage);
  return readUser(sessionStorage);
};

export const storeAuthSession = (token, user, remember = true) => {
  const storage = remember ? localStorage : sessionStorage;
  const otherStorage = remember ? sessionStorage : localStorage;

  otherStorage.removeItem(TOKEN_KEY);
  otherStorage.removeItem(USER_KEY);
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

export const storeUser = (user) => {
  const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  storage.setItem(USER_KEY, JSON.stringify(user));
};

export const replaceStoredAuth = (token, user) => {
  storeAuthSession(token, user, Boolean(localStorage.getItem(TOKEN_KEY)));
};
