const isLocal = window.location.hostname === "localhost";

export const API_URL = isLocal
	? "http://localhost:3000/api"
	: "https://AQUI-VA-LA-URL-DEL-BACKEND/api";
