import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_URL } from "../api.config";
import type { KanbanList } from "../models/List";

@Injectable({ providedIn: "root" })
export class ListsService {
	private readonly http = inject(HttpClient);

	createList(
		boardId: string,
		payload: { title: string; wipLimit?: number | null },
	) {
		return this.http.post<KanbanList>(
			`${API_URL}/boards/${boardId}/lists`,
			payload,
		);
	}

	updateList(
		boardId: string,
		listId: string,
		payload: { title?: string; wipLimit?: number | null },
	) {
		return this.http.patch<KanbanList>(
			`${API_URL}/boards/${boardId}/lists/${listId}`,
			payload,
		);
	}

	reorderLists(boardId: string, orderedIds: string[]) {
		return this.http.patch<KanbanList[]>(
			`${API_URL}/boards/${boardId}/lists/reorder`,
			{ orderedIds },
		);
	}

	archiveList(boardId: string, listId: string, archived: boolean) {
		return this.http.patch(
			`${API_URL}/boards/${boardId}/lists/${listId}/archive`,
			{
				archived,
			},
		);
	}
}
