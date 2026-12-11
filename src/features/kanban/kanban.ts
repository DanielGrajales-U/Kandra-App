import {
	CdkDrag,
	type CdkDragDrop,
	CdkDropList,
	CdkDropListGroup,
	moveItemInArray,
	transferArrayItem,
} from "@angular/cdk/drag-drop";
import { DatePipe } from "@angular/common";
import type { HttpErrorResponse } from "@angular/common/http";
import {
	Component,
	computed,
	inject,
	type OnInit,
	signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import {
	Archive,
	ArrowLeft,
	ArrowRight,
	Calendar,
	Check,
	LucideAngularModule,
	MessageSquare,
	Pencil,
	Plus,
	Search,
	SlidersHorizontal,
	SquareCheck,
	TriangleAlert,
	X,
} from "lucide-angular";
import type { BoardRole } from "../../core/models/Auth";
import type { BoardLabel, BoardMember } from "../../core/models/Board";
import type { KanbanCard } from "../../core/models/Card";
import type { KanbanList } from "../../core/models/List";
import { BoardService } from "../../core/services/BoardService";
import { CardService } from "../../core/services/CardService";
import { ListsService } from "../../core/services/ListsService";
import { CardModal } from "./card-modal/card-modal";

@Component({
	selector: "app-kanban",
	imports: [
		FormsModule,
		DatePipe,
		CdkDropListGroup,
		CdkDropList,
		CdkDrag,
		CardModal,
		LucideAngularModule,
	],
	templateUrl: "./kanban.html",
})
export class KanbanPage implements OnInit {
	private readonly route = inject(ActivatedRoute);
	private readonly boardService = inject(BoardService);
	private readonly listsService = inject(ListsService);
	private readonly cardService = inject(CardService);
	readonly icons = {
		TriangleAlert,
		Archive,
		ArrowLeft,
		ArrowRight,
		Calendar,
		Check,
		SquareCheck,
		MessageSquare,
		Pencil,
		Plus,
		Search,
		SlidersHorizontal,
		X,
	};

	boardId = "";
	readonly boardName = signal("");
	readonly boardDescription = signal("");
	readonly myRole = signal<BoardRole>("OBSERVER");
	readonly lists = signal<KanbanList[]>([]);
	readonly members = signal<BoardMember[]>([]);
	readonly labels = signal<BoardLabel[]>([]);
	readonly loading = signal(true);
	readonly alertMessage = signal<string | null>(null);

	// Permisos en UI (el servidor valida siempre de nuevo con BoardRoleGuard)
	readonly isAdmin = computed(() => this.myRole() === "ADMIN");
	readonly canEditCards = computed(
		() => this.myRole() === "ADMIN" || this.myRole() === "MEMBER",
	);

	// Filtros RF-08
	searchQuery = "";
	assigneeFilter = "";
	labelFilter = "";
	dueFilter: "" | "overdue" | "upcoming" | "none" = "";

	// Estado UI crear tarjeta / lista / editar lista / WIP
	readonly addingCardListId = signal<string | null>(null);
	newCardTitle = "";
	newCardDescription = "";

	readonly showAddList = signal(false);
	newListTitle = "";
	newListWip: number | null = null;

	readonly editingListId = signal<string | null>(null);
	editListTitle = "";

	readonly editingWipListId = signal<string | null>(null);
	editWipValue: number | null = null;

	// Para abrir el modal en el Paso 5B
	readonly selectedCardId = signal<string | null>(null);

	ngOnInit() {
		this.boardId = this.route.parent?.snapshot.paramMap.get("boardId") ?? "";
		this.loadBoard();
	}

	loadBoard() {
		this.boardService.getBoardById(this.boardId).subscribe({
			next: (board) => {
				this.boardName.set(board.name);
				this.boardDescription.set(board.description ?? "");
				this.myRole.set(board.myRole ?? "OBSERVER");
				this.lists.set(board.lists ?? []);
				this.members.set(board.members ?? []);
				this.labels.set(board.labels ?? []);
				this.loading.set(false);
			},
			error: () => {
				this.alertMessage.set("No se pudo cargar el tablero.");
				this.loading.set(false);
			},
		});
	}

	hasFilters(): boolean {
		return Boolean(
			this.searchQuery.trim() ||
				this.assigneeFilter ||
				this.labelFilter ||
				this.dueFilter,
		);
	}

	clearFilters() {
		this.searchQuery = "";
		this.assigneeFilter = "";
		this.labelFilter = "";
		this.dueFilter = "";
	}

	filteredCards(list: KanbanList): KanbanCard[] {
		const q = this.searchQuery.trim().toLowerCase();
		return list.cards.filter((card) => {
			if (
				q &&
				!card.title.toLowerCase().includes(q) &&
				!card.description.toLowerCase().includes(q)
			) {
				return false;
			}
			if (
				this.assigneeFilter &&
				!card.assignees.some((a) => a.userId === this.assigneeFilter)
			) {
				return false;
			}
			if (
				this.labelFilter &&
				!card.labels.some((l) => l.labelId === this.labelFilter)
			) {
				return false;
			}
			if (this.dueFilter === "none" && card.dueDate !== null) return false;
			if (this.dueFilter === "overdue" && !this.isOverdue(card.dueDate))
				return false;
			if (
				this.dueFilter === "upcoming" &&
				(!card.dueDate || this.isOverdue(card.dueDate))
			) {
				return false;
			}
			return true;
		});
	}

	// Drag & Drop entre listas y dentro de la misma lista (RF-05 + RF-07)
	onCardDrop(event: CdkDragDrop<KanbanCard[]>, targetList: KanbanList) {
		this.alertMessage.set(null);
		if (!this.canEditCards()) return;

		const card = event.item.data as KanbanCard;

		if (event.previousContainer === event.container) {
			if (event.previousIndex === event.currentIndex) return;
			moveItemInArray(
				targetList.cards,
				event.previousIndex,
				event.currentIndex,
			);
		} else {
			// Chequeo rápido de WIP (y el servidor igual valida con 409)
			if (
				targetList.wipLimit !== null &&
				targetList.cards.length >= targetList.wipLimit
			) {
				this.alertMessage.set(
					`Límite WIP alcanzado: "${targetList.title}" permite máximo ${targetList.wipLimit} tarjetas.`,
				);
				return;
			}
			transferArrayItem(
				event.previousContainer.data,
				event.container.data,
				event.previousIndex,
				event.currentIndex,
			);
		}

		this.cardService
			.moveCard(this.boardId, card.id, {
				targetListId: targetList.id,
				position: event.currentIndex,
			})
			.subscribe({
				error: (err: HttpErrorResponse) => {
					this.alertMessage.set(
						err.error?.message || "No se pudo mover la tarjeta.",
					);
					// Re-sincroniza con la BD si el servidor rechazó el movimiento (ej. 409 WIP)
					this.loadBoard();
				},
			});
	}

	// Crear tarjeta
	openAddCard(list: KanbanList) {
		this.alertMessage.set(null);
		if (list.wipLimit !== null && list.cards.length >= list.wipLimit) {
			this.alertMessage.set(
				`No puedes agregar otra tarjeta: "${list.title}" alcanzó su límite WIP (${list.wipLimit}/${list.wipLimit}).`,
			);
			return;
		}
		this.addingCardListId.set(list.id);
		this.newCardTitle = "";
		this.newCardDescription = "";
	}

	submitNewCard(listId: string) {
		if (!this.newCardTitle.trim()) return;
		this.alertMessage.set(null);

		this.cardService
			.createCard(this.boardId, {
				listId,
				title: this.newCardTitle.trim(),
				description: this.newCardDescription.trim(),
			})
			.subscribe({
				next: () => {
					this.addingCardListId.set(null);
					this.loadBoard();
				},
				error: (err: HttpErrorResponse) => {
					this.alertMessage.set(
						err.error?.message || "No se pudo crear la tarjeta.",
					);
				},
			});
	}

	// Listas: crear, renombrar, ajustar WIP, reordenar, archivar (solo ADMIN)
	submitNewList() {
		if (!this.newListTitle.trim()) return;
		const wip =
			this.newListWip && this.newListWip > 0 ? Number(this.newListWip) : null;
		this.listsService
			.createList(this.boardId, {
				title: this.newListTitle.trim(),
				wipLimit: wip,
			})
			.subscribe({
				next: () => {
					this.newListTitle = "";
					this.newListWip = null;
					this.showAddList.set(false);
					this.loadBoard();
				},
				error: (err: HttpErrorResponse) => {
					this.alertMessage.set(
						err.error?.message || "No se pudo crear la lista.",
					);
				},
			});
	}

	startRenameList(list: KanbanList) {
		this.editingListId.set(list.id);
		this.editListTitle = list.title;
	}

	saveRenameList(listId: string) {
		if (!this.editListTitle.trim()) return;
		this.listsService
			.updateList(this.boardId, listId, { title: this.editListTitle.trim() })
			.subscribe({
				next: () => {
					this.editingListId.set(null);
					this.loadBoard();
				},
			});
	}

	startEditWip(list: KanbanList) {
		this.editingWipListId.set(list.id);
		this.editWipValue = list.wipLimit;
	}

	saveWip(listId: string) {
		this.alertMessage.set(null);
		const wip =
			this.editWipValue && this.editWipValue > 0
				? Number(this.editWipValue)
				: null;
		this.listsService
			.updateList(this.boardId, listId, { wipLimit: wip })
			.subscribe({
				next: () => {
					this.editingWipListId.set(null);
					this.loadBoard();
				},
				error: (err: HttpErrorResponse) => {
					this.alertMessage.set(
						err.error?.message || "No se pudo actualizar el límite WIP.",
					);
				},
			});
	}

	moveListOrder(index: number, direction: -1 | 1) {
		const current = [...this.lists()];
		const targetIndex = index + direction;
		if (targetIndex < 0 || targetIndex >= current.length) return;
		moveItemInArray(current, index, targetIndex);
		this.lists.set(current);
		this.listsService
			.reorderLists(
				this.boardId,
				current.map((l) => l.id),
			)
			.subscribe({ error: () => this.loadBoard() });
	}

	archiveList(listId: string) {
		this.listsService.archiveList(this.boardId, listId, true).subscribe({
			next: () => this.loadBoard(),
		});
	}

	openCard(cardId: string) {
		this.selectedCardId.set(cardId);
	}

	// Helpers para la plantilla HTML
	isOverdue(dueDate: string | null): boolean {
		if (!dueDate) return false;
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		return new Date(dueDate) < today;
	}

	completedChecklistCount(card: KanbanCard): number {
		return card.checklist.filter((item) => item.completed).length;
	}

	commentsCount(card: KanbanCard): number {
		return card._count?.comments ?? card.comments?.length ?? 0;
	}

	initials(name: string): string {
		return name
			.split(/\s+/)
			.slice(0, 2)
			.map((p) => p[0]?.toUpperCase() ?? "")
			.join("");
	}

	labelBarClass(color: string): string {
		const map: Record<string, string> = {
			blue: "bg-blue-600",
			emerald: "bg-emerald-600",
			amber: "bg-amber-500",
			rose: "bg-rose-600",
			slate: "bg-slate-600",
		};
		return map[color] ?? "bg-slate-600";
	}
}
