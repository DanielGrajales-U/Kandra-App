import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_URL } from "../api.config";
import type { BoardLabel, BoardSummary } from "../models/Board";

@Injectable({ providedIn: "root" })
export class BoardService {
	private readonly http = inject(HttpClient);

	getBoards(archived = false) {
		return this.http.get<BoardSummary[]>(`${API_URL}/boards`, {
			params: { archived: String(archived) },
		});
	}

	getBoardById(boardId: string) {
		return this.http.get<any>(`${API_URL}/boards/${boardId}`);
	}

	createBoard(payload: { name: string; description?: string }) {
		return this.http.post<BoardSummary>(`${API_URL}/boards`, payload);
	}

	updateBoard(
		boardId: string,
		payload: { name?: string; description?: string },
	) {
		return this.http.patch(`${API_URL}/boards/${boardId}`, payload);
	}

	archiveBoard(boardId: string, archived: boolean) {
		return this.http.patch(`${API_URL}/boards/${boardId}/archive`, {
			archived,
		});
	}

	createLabel(boardId: string, payload: { name: string; color: string }) {
		return this.http.post<BoardLabel>(
			`${API_URL}/boards/${boardId}/labels`,
			payload,
		);
	}

	deleteLabel(boardId: string, labelId: string) {
		return this.http.delete(`${API_URL}/boards/${boardId}/labels/${labelId}`);
	}
}
