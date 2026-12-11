import type { BoardRole, User } from "./Auth";

export interface BoardLabel {
	id: string;
	boardId: string;
	name: string;
	color: string;
}

export interface BoardMember {
	boardId: string;
	userId: string;
	role: BoardRole;
	joinedAt: string;
	user: User;
}

export interface BoardSummary {
	id: string;
	name: string;
	description: string;
	archived: boolean;
	createdAt: string;
	updatedAt: string;
	myRole: BoardRole;
	_count: {
		members: number;
		lists: number;
	};
}
