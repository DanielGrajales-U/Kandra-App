import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_URL } from "../api.config";
import type { BoardRole } from "../models/Auth";
import type { BoardMember } from "../models/Board";

@Injectable({ providedIn: "root" })
export class MemberService {
	private readonly http = inject(HttpClient);

	getMembers(boardId: string, filters?: { q?: string; role?: BoardRole | "" }) {
		let params = new HttpParams();
		if (filters?.q?.trim()) params = params.set("q", filters.q.trim());
		if (filters?.role) params = params.set("role", filters.role);
		return this.http.get<BoardMember[]>(
			`${API_URL}/boards/${boardId}/members`,
			{ params },
		);
	}

	inviteMember(boardId: string, payload: { email: string; role: BoardRole }) {
		return this.http.post<BoardMember>(
			`${API_URL}/boards/${boardId}/members`,
			payload,
		);
	}

	updateRole(boardId: string, memberUserId: string, role: BoardRole) {
		return this.http.patch<BoardMember>(
			`${API_URL}/boards/${boardId}/members/${memberUserId}`,
			{ role },
		);
	}

	removeMember(boardId: string, memberUserId: string) {
		return this.http.delete(
			`${API_URL}/boards/${boardId}/members/${memberUserId}`,
		);
	}
}
