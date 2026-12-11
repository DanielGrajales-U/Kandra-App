import type { Routes } from "@angular/router";
import { authGuard, guestGuard } from "../core/guards/authGuard";
import { AuditPage } from "../features/audit/audit";
import { AuthPage } from "../features/auth/auth";
import { BoardsPage } from "../features/boards/boards";
import { KanbanPage } from "../features/kanban/kanban";
import { MembersPage } from "../features/members/members";
import { BoardLayout } from "../layouts/board-layout/board-layout";

export const routes: Routes = [
	{ path: "auth", component: AuthPage, canActivate: [guestGuard] },
	{ path: "boards", component: BoardsPage, canActivate: [authGuard] },
	{
		path: "boards/:boardId",
		component: BoardLayout,
		canActivate: [authGuard],
		children: [
			{ path: "kanban", component: KanbanPage },
			{ path: "members", component: MembersPage },
			{ path: "audit", component: AuditPage },
			{ path: "", redirectTo: "kanban", pathMatch: "full" },
		],
	},
	{ path: "", redirectTo: "boards", pathMatch: "full" },
	{ path: "**", redirectTo: "boards" },
];
