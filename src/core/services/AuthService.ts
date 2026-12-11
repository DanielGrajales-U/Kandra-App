import { HttpClient } from "@angular/common/http";
import { computed, Injectable, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { tap } from "rxjs";
import { API_URL } from "../api.config";
import type { AuthResponse, User } from "../models/Auth";

const TOKEN_KEY = "kandra_token";

@Injectable({ providedIn: "root" })
export class AuthService {
	private readonly http = inject(HttpClient);
	private readonly router = inject(Router);

	readonly currentUser = signal<User | null>(null);
	readonly isAuthenticated = computed(() => Boolean(this.getToken()));

	getToken(): string | null {
		return localStorage.getItem(TOKEN_KEY);
	}

	login(payload: { email: string; password: string }) {
		return this.http
			.post<AuthResponse>(`${API_URL}/auth/login`, payload)
			.pipe(tap((res) => this.saveSession(res)));
	}

	register(payload: { fullName: string; email: string; password: string }) {
		return this.http
			.post<AuthResponse>(`${API_URL}/auth/register`, payload)
			.pipe(tap((res) => this.saveSession(res)));
	}

	loadMe() {
		return this.http
			.get<User>(`${API_URL}/auth/me`)
			.pipe(tap((user) => this.currentUser.set(user)));
	}

	logout() {
		localStorage.removeItem(TOKEN_KEY);
		this.currentUser.set(null);
		this.router.navigate(["/auth"]);
	}

	private saveSession(res: AuthResponse) {
		localStorage.setItem(TOKEN_KEY, res.accessToken);
		this.currentUser.set(res.user);
	}
}
