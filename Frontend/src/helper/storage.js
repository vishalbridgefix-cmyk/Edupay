import SecureLS from "secure-ls";
const secureStorage = new SecureLS({
  encodingType: "aes",
});

export const setToken = (token) => {
  try {
    secureStorage.set("token", token);
    return true;
  } catch (error) {
    console.error("Token encryption error:", error);
    return false;
  }
};

export const getToken = () => {
  try {
    return secureStorage.get("token") || null;
  } catch (error) {
    console.error("Token decryption error:", error);
    return null;
  }
};

export const removeToken = () => {
  try {
    secureStorage.remove("token");
    return true;
  } catch (error) {
    console.error("Token removal error:", error);
    return false;
  }
};