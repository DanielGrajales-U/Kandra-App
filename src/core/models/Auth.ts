export type BoardRole = "ADMIN" | "MEMBER" | "OBSERVER";

export interface User {
	id: string;
	fullName: string;
	email: string;
	createdAt?: string;
}

export interface AuthResponse {
	user: User;
	accessToken: string;
}
