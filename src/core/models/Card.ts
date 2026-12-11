import type { User } from "./Auth";
import type { BoardLabel } from "./Board";

export interface ChecklistItem {
	id: string;
	cardId: string;
	text: string;
	completed: boolean;
	position: number;
}

export interface CardComment {
	id: string;
	cardId: string;
	authorId: string;
	content: string;
	createdAt: string;
	author: User;
}

export interface KanbanCard {
	id: string;
	listId: string;
	title: string;
	description: string;
	dueDate: string | null;
	position: number;
	createdAt: string;
	updatedAt: string;
	assignees: { userId: string; user: User }[];
	labels: { labelId: string; label: BoardLabel }[];
	checklist: ChecklistItem[];
	comments?: CardComment[];
	_count?: { comments: number };
}
