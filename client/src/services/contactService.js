import API from "./api";

export const submitContactQuery = (data) => API.post("/contact", data);

export const fetchContactQueries = () => API.get("/admin/contact");
