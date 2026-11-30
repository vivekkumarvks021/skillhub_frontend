import { api } from "@/api/client";

export async function loginUser(credentials) {
  const { data } = await api.post("/auth/login", credentials);

  return data.data.user;
}

export async function signupDeveloper({ name, email, password }) {
  const { data } = await api.post("/auth/signup", {
    name: name.trim(),
    email: email.trim(),
    password,
  });

  return data;
}
