import { Component, inject, type OnInit, signal } from "@angular/core";
import {
	ActivatedRoute,
	RouterLink,
	RouterLinkActive,
	RouterOutlet,
} from "@angular/router";
import type { BoardRole } from "../../core/models/Auth";
import { AuthService } from "../../core/services/AuthService";
import { BoardService } from "../../core/services/BoardService";

@Component({
	selector: "app-board-layout",
	imports: [RouterOutlet, RouterLink, RouterLinkActive],
	templateUrl: "./board-layout.html",
})
export class BoardLayout implements OnInit {
	readonly auth = inject(AuthService);
	private readonly route = inject(ActivatedRoute);
	private readonly boardService = inject(BoardService);

	readonly boardId = signal("");
	readonly boardName = signal("Cargando tablero...");
	readonly myRole = signal<BoardRole | null>(null);

	ngOnInit() {
		if (!this.auth.currentUser()) {
			this.auth.loadMe().subscribe();
		}

		const id = this.route.snapshot.paramMap.get("boardId") ?? "";
		this.boardId.set(id);

		if (id) {
			this.boardService.getBoardById(id).subscribe({
				next: (board) => {
					this.boardName.set(board.name);
					this.myRole.set(board.myRole);
				},
			});
		}
	}
}
