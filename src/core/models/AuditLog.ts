import type { User } from "./Auth";

export type AuditActionType = "BOARD" | "MEMBER" | "LIST" | "CARD" | "WIP";

export interface AuditLog {
	id: string;
	boardId: string;
	actorId: string;
	actionType: AuditActionType;
	summary: string;
	createdAt: string;
	actor: User;
}
