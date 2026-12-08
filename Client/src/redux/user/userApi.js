import apiClient from "../../services/axiosIntsance";

export const createUserApi = (userData) => {
  return apiClient.post("/user/addUser", userData);
};

export const getAllUsersApi = () => {
  return apiClient.get("/user/getAllUsers");
};
