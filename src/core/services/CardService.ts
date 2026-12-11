import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { API_URL } from "../api.config";
import type { CardComment, ChecklistItem, KanbanCard } from "../models/Card";

@Injectable({ providedIn: "root" })
export class CardService {
	private readonly http = inject(HttpClient);

	getCard(boardId: string, cardId: string) {
		return this.http.get<KanbanCard>(
			`${API_URL}/boards/${boardId}/cards/${cardId}`,
		);
	}

	createCard(
		boardId: string,
		payload: {
			listId: string;
			title: string;
			description?: string;
			dueDate?: string | null;
		},
	) {
		return this.http.post<KanbanCard>(
			`${API_URL}/boards/${boardId}/cards`,
			payload,
		);
	}

	updateCard(
		boardId: string,
		cardId: string,
		payload: {
			title?: string;
			description?: string;
			dueDate?: string | null;
			assigneeIds?: string[];
			labelIds?: string[];
		},
	) {
		return this.http.patch<KanbanCard>(
			`${API_URL}/boards/${boardId}/cards/${cardId}`,
			payload,
		);
	}

	moveCard(
		boardId: string,
		cardId: string,
		payload: { targetListId: string; position: number },
	) {
		return this.http.patch<KanbanCard>(
			`${API_URL}/boards/${boardId}/cards/${cardId}/move`,
			payload,
		);
	}

	deleteCard(boardId: string, cardId: string) {
		return this.http.delete(`${API_URL}/boards/${boardId}/cards/${cardId}`);
	}

	addChecklistItem(boardId: string, cardId: string, text: string) {
		return this.http.post<ChecklistItem>(
			`${API_URL}/boards/${boardId}/cards/${cardId}/checklist`,
			{ text },
		);
	}

	updateChecklistItem(
		boardId: string,
		cardId: string,
		itemId: string,
		payload: { text?: string; completed?: boolean },
	) {
		return this.http.patch<ChecklistItem>(
			`${API_URL}/boards/${boardId}/cards/${cardId}/checklist/${itemId}`,
			payload,
		);
	}

	deleteChecklistItem(boardId: string, cardId: string, itemId: string) {
		return this.http.delete(
			`${API_URL}/boards/${boardId}/cards/${cardId}/checklist/${itemId}`,
		);
	}

	addComment(boardId: string, cardId: string, content: string) {
		return this.http.post<CardComment>(
			`${API_URL}/boards/${boardId}/cards/${cardId}/comments`,
			{ content },
		);
	}

	deleteComment(boardId: string, cardId: string, commentId: string) {
		return this.http.delete(
			`${API_URL}/boards/${boardId}/cards/${cardId}/comments/${commentId}`,
		);
	}
}
