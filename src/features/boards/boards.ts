import { Component, inject, type OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import type { BoardRole } from "../../core/models/Auth";
import type { BoardSummary } from "../../core/models/Board";
import { AuthService } from "../../core/services/AuthService";
import { BoardService } from "../../core/services/BoardService";

@Component({
	selector: "app-boards",
	imports: [FormsModule],
	templateUrl: "./boards.html",
})
export class BoardsPage implements OnInit {
	readonly auth = inject(AuthService);
	private readonly boardService = inject(BoardService);
	private readonly router = inject(Router);

	readonly boards = signal<BoardSummary[]>([]);
	readonly loading = signal(true);
	readonly showArchived = signal(false);
	readonly showCreateForm = signal(false);
	readonly errorMessage = signal<string | null>(null);

	// Campos del formulario de crear tablero
	newName = "";
	newDescription = "";

	// Edición inline de nombre (solo ADMIN)
	readonly editingBoardId = signal<string | null>(null);
	editName = "";

	ngOnInit() {
		if (!this.auth.currentUser()) {
			this.auth.loadMe().subscribe();
		}
		this.loadBoards();
	}

	loadBoards() {
		this.loading.set(true);
		this.errorMessage.set(null);
		this.boardService.getBoards(this.showArchived()).subscribe({
			next: (data) => {
				this.boards.set(data);
				this.loading.set(false);
			},
			error: () => {
				this.errorMessage.set("No se pudieron cargar tus tableros.");
				this.loading.set(false);
			},
		});
	}

	setFilter(archived: boolean) {
		this.showArchived.set(archived);
		this.loadBoards();
	}

	createBoard() {
		if (this.newName.trim().length < 2) return;
		this.boardService
			.createBoard({
				name: this.newName.trim(),
				description: this.newDescription.trim(),
			})
			.subscribe({
				next: () => {
					this.newName = "";
					this.newDescription = "";
					this.showCreateForm.set(false);
					this.showArchived.set(false);
					this.loadBoards();
				},
				error: () => this.errorMessage.set("No se pudo crear el tablero."),
			});
	}

	startRename(board: BoardSummary) {
		this.editingBoardId.set(board.id);
		this.editName = board.name;
	}

	saveRename(boardId: string) {
		if (this.editName.trim().length < 2) return;
		this.boardService
			.updateBoard(boardId, { name: this.editName.trim() })
			.subscribe({
				next: () => {
					this.editingBoardId.set(null);
					this.loadBoards();
				},
			});
	}

	toggleArchive(board: BoardSummary) {
		this.boardService.archiveBoard(board.id, !board.archived).subscribe({
			next: () => this.loadBoards(),
		});
	}

	openBoard(boardId: string) {
		this.router.navigate(["/boards", boardId, "kanban"]);
	}

	roleLabel(role: BoardRole): string {
		const map: Record<BoardRole, string> = {
			ADMIN: "Administrador",
			MEMBER: "Miembro",
			OBSERVER: "Observador",
		};
		return map[role];
	}
}
