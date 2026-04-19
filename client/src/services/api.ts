import ky from "ky";

export const api = ky.create({
  baseUrl: "http://localhost:8000",
});
