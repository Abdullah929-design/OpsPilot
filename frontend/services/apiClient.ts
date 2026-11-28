import axios from "axios";

// Dynamically resolve the backend URL based on the current frontend domain
const isProxyMode = () =>
  typeof window !== "undefined" &&
  (process.env.NEXT_PUBLIC_USE_PROXY === "true" ||
    window.location.hostname.endsWith(".vercel.app"));

const getApiBaseUrl = () => {
  if (typeof window === "undefined") {
    return process.env.NEXT_PUBLIC_API_URL || "http://opspilot.test/api";
  }
  if (isProxyMode()) {
    return "/api";
  }
  // Maps frontend domain (e.g. acme.opspilot.test:3000) to API domain (http://acme.opspilot.test/api)
  return `${window.location.protocol}//${window.location.hostname}/api`;
};

const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

apiClient.interceptors.request.use((config) => {
  if (isProxyMode()) {
    const params = new URLSearchParams(window.location.search);
    const queryTenant = params.get("tenant");
    if (queryTenant) {
      localStorage.setItem("tenant_subdomain", queryTenant);
    }
    const tenant = queryTenant || localStorage.getItem("tenant_subdomain") || "acme";
    config.headers["X-Tenant-Subdomain"] = tenant;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/platform/login") {
        window.location.href = path.startsWith("/platform") ? "/platform/login" : "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
