import type { KanbanCard } from "./Card";

export interface KanbanList {
	id: string;
	boardId: string;
	title: string;
	position: number;
	wipLimit: number | null;
	archived: boolean;
	cards: KanbanCard[];
}
