import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // Your Backend URL
  withCredentials: true, // <--- CRITICAL: Sends cookies with requests
});

export const fetchUserProfile = async () =>
  await api
    .get("/users/profile")
    .then((res) => {
      return res.data.user;
    })
    .catch((err) => console.error(err));

export const getCurrentAcademicYear = async () =>
  await api
    .get("/academicYears/current")
    .then((res) => {
      return res.data;
    })
    .catch((err) => console.error(err));

export default api;
