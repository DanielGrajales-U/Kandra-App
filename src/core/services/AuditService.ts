import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_URL } from "../api.config";
import type { AuditActionType, AuditLog } from "../models/AuditLog";

@Injectable({ providedIn: "root" })
export class AuditService {
	private readonly http = inject(HttpClient);

	getLogs(
		boardId: string,
		filters?: { q?: string; actionType?: AuditActionType | "" },
	) {
		let params = new HttpParams();
		if (filters?.q?.trim()) params = params.set("q", filters.q.trim());
		if (filters?.actionType)
			params = params.set("actionType", filters.actionType);
		return this.http.get<AuditLog[]>(`${API_URL}/boards/${boardId}/audit`, {
			params,
		});
	}
}
