import apiClient from "../../services/axiosIntsance";

export const fetchMessagesApi = (userId) => {
  return apiClient.get(`/message/${userId}`);
};
