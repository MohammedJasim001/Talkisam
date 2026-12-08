import apiClient from "../../services/axiosIntsance";

export const loginApi = (userData) => {
  return apiClient.post("/auth/login", userData);
};
