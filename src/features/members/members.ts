import { DatePipe } from "@angular/common";
import type { HttpErrorResponse } from "@angular/common/http";
import { Component, inject, type OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import type { BoardRole } from "../../core/models/Auth";
import type { BoardMember } from "../../core/models/Board";
import { BoardService } from "../../core/services/BoardService";
import { MemberService } from "../../core/services/MemberService";

@Component({
	selector: "app-members",
	imports: [FormsModule, DatePipe],
	templateUrl: "./members.html",
})
export class MembersPage implements OnInit {
	private readonly route = inject(ActivatedRoute);
	private readonly memberService = inject(MemberService);
	private readonly boardService = inject(BoardService);

	private boardId = "";
	readonly members = signal<BoardMember[]>([]);
	readonly myRole = signal<BoardRole>("OBSERVER");
	readonly feedback = signal<{ type: "ok" | "error"; text: string } | null>(
		null,
	);

	// Filtros
	searchQuery = "";
	roleFilter: BoardRole | "" = "";

	// Formulario invitar
	inviteEmail = "";
	inviteRole: BoardRole = "MEMBER";

	ngOnInit() {
		this.boardId = this.route.parent?.snapshot.paramMap.get("boardId") ?? "";
		this.boardService.getBoardById(this.boardId).subscribe({
			next: (b) => this.myRole.set(b.myRole ?? "OBSERVER"),
		});
		this.loadMembers();
	}

	loadMembers() {
		this.memberService
			.getMembers(this.boardId, { q: this.searchQuery, role: this.roleFilter })
			.subscribe({
				next: (list) => this.members.set(list),
			});
	}

	invite() {
		this.feedback.set(null);
		if (!this.inviteEmail.trim()) return;

		this.memberService
			.inviteMember(this.boardId, {
				email: this.inviteEmail.trim(),
				role: this.inviteRole,
			})
			.subscribe({
				next: () => {
					this.inviteEmail = "";
					this.feedback.set({
						type: "ok",
						text: "Miembro agregado al tablero.",
					});
					this.loadMembers();
				},
				error: (err: HttpErrorResponse) => {
					this.feedback.set({
						type: "error",
						text: err.error?.message || "No se pudo invitar al usuario.",
					});
				},
			});
	}

	changeRole(memberUserId: string, role: BoardRole) {
		this.feedback.set(null);
		this.memberService.updateRole(this.boardId, memberUserId, role).subscribe({
			next: () => {
				this.feedback.set({ type: "ok", text: "Rol actualizado." });
				this.loadMembers();
			},
			error: (err: HttpErrorResponse) => {
				this.feedback.set({
					type: "error",
					text: err.error?.message || "No se pudo cambiar el rol.",
				});
				this.loadMembers();
			},
		});
	}

	remove(memberUserId: string) {
		this.feedback.set(null);
		this.memberService.removeMember(this.boardId, memberUserId).subscribe({
			next: () => this.loadMembers(),
			error: (err: HttpErrorResponse) => {
				this.feedback.set({
					type: "error",
					text: err.error?.message || "No se pudo remover al miembro.",
				});
			},
		});
	}

	initials(name: string): string {
		return name
			.split(/\s+/)
			.slice(0, 2)
			.map((p) => p[0]?.toUpperCase() ?? "")
			.join("");
	}
}
