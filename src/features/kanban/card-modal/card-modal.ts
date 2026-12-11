import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BoardLabel, BoardMember } from '../../../core/models/Board';
import { ChecklistItem, KanbanCard } from '../../../core/models/Card';
import { KanbanList } from '../../../core/models/List';
import { CardService } from '../../../core/services/CardService';

@Component({
  selector: 'app-card-modal',
  imports: [FormsModule, DatePipe],
  templateUrl: './card-modal.html',
})
export class CardModal implements OnInit {
  private readonly cardService = inject(CardService);

  readonly boardId = input.required<string>();
  readonly cardId = input.required<string>();
  readonly lists = input.required<KanbanList[]>();
  readonly members = input.required<BoardMember[]>();
  readonly labels = input.required<BoardLabel[]>();
  readonly canEdit = input<boolean>(true);

  readonly closed = output<void>();
  readonly changed = output<void>();

  readonly card = signal<KanbanCard | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  titleInput = '';
  descriptionInput = '';
  dueDateInput = '';
  newChecklistText = '';
  newCommentText = '';

  ngOnInit() {
    this.loadCard();
  }

  loadCard() {
    this.cardService.getCard(this.boardId(), this.cardId()).subscribe({
      next: (data) => {
        this.card.set(data);
        this.titleInput = data.title;
        this.descriptionInput = data.description;
        this.dueDateInput = data.dueDate ? data.dueDate.slice(0, 10) : '';
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('No se pudo cargar el detalle de la tarjeta.');
        this.loading.set(false);
      },
    });
  }

  saveBasicInfo() {
    const current = this.card();
    if (!current || !this.canEdit() || !this.titleInput.trim()) return;

    this.cardService
      .updateCard(this.boardId(), current.id, {
        title: this.titleInput.trim(),
        description: this.descriptionInput.trim(),
      })
      .subscribe({
        next: (updated) => {
          this.card.set(updated);
          this.changed.emit();
        },
      });
  }

  onListChange(targetListId: string) {
    const current = this.card();
    if (!current || !this.canEdit() || targetListId === current.listId) return;
    this.errorMessage.set(null);

    this.cardService
      .moveCard(this.boardId(), current.id, { targetListId, position: 0 })
      .subscribe({
        next: (updated) => {
          this.card.set(updated);
          this.changed.emit();
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(err.error?.message || 'No se pudo mover la tarjeta.');
          this.loadCard();
        },
      });
  }

  saveDueDate(dateStr: string) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    this.dueDateInput = dateStr;
    const dueDate = dateStr ? `${dateStr}T12:00:00.000Z` : null;

    this.cardService
      .updateCard(this.boardId(), current.id, { dueDate })
      .subscribe({
        next: (updated) => {
          this.card.set(updated);
          this.changed.emit();
        },
      });
  }

  isAssigned(userId: string): boolean {
    return this.card()?.assignees.some((a) => a.userId === userId) ?? false;
  }

  toggleAssignee(userId: string) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    const currentIds = current.assignees.map((a) => a.userId);
    const nextIds = currentIds.includes(userId)
      ? currentIds.filter((id) => id !== userId)
      : [...currentIds, userId];

    this.cardService
      .updateCard(this.boardId(), current.id, { assigneeIds: nextIds })
      .subscribe({
        next: (updated) => {
          this.card.set(updated);
          this.changed.emit();
        },
      });
  }

  hasLabel(labelId: string): boolean {
    return this.card()?.labels.some((l) => l.labelId === labelId) ?? false;
  }

  toggleLabel(labelId: string) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    const currentIds = current.labels.map((l) => l.labelId);
    const nextIds = currentIds.includes(labelId)
      ? currentIds.filter((id) => id !== labelId)
      : [...currentIds, labelId];

    this.cardService
      .updateCard(this.boardId(), current.id, { labelIds: nextIds })
      .subscribe({
        next: (updated) => {
          this.card.set(updated);
          this.changed.emit();
        },
      });
  }

  // Checklist
  addChecklist() {
    const current = this.card();
    if (!current || !this.canEdit() || !this.newChecklistText.trim()) return;

    this.cardService
      .addChecklistItem(this.boardId(), current.id, this.newChecklistText.trim())
      .subscribe({
        next: () => {
          this.newChecklistText = '';
          this.loadCard();
          this.changed.emit();
        },
      });
  }

  toggleChecklist(item: ChecklistItem) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    this.cardService
      .updateChecklistItem(this.boardId(), current.id, item.id, {
        completed: !item.completed,
      })
      .subscribe({
        next: () => {
          this.loadCard();
          this.changed.emit();
        },
      });
  }

  removeChecklist(itemId: string) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    this.cardService
      .deleteChecklistItem(this.boardId(), current.id, itemId)
      .subscribe({
        next: () => {
          this.loadCard();
          this.changed.emit();
        },
      });
  }

  // Comentarios
  addComment() {
    const current = this.card();
    if (!current || !this.canEdit() || !this.newCommentText.trim()) return;

    this.cardService
      .addComment(this.boardId(), current.id, this.newCommentText.trim())
      .subscribe({
        next: () => {
          this.newCommentText = '';
          this.loadCard();
          this.changed.emit();
        },
      });
  }

  removeComment(commentId: string) {
    const current = this.card();
    if (!current || !this.canEdit()) return;

		this.cardService
			.deleteComment(this.boardId(), current.id, commentId)
			.subscribe({
				next: () => {
					this.loadCard();
					this.changed.emit();
				},
				error: (err: HttpErrorResponse) => {
					this.errorMessage.set(
						err.error?.message || "No puedes eliminar este comentario.",
					);
				},
			});
	}

  deleteCard() {
    const current = this.card();
    if (!current || !this.canEdit()) return;

    this.cardService.deleteCard(this.boardId(), current.id).subscribe({
      next: () => {
        this.changed.emit();
        this.closed.emit();
      },
    });
  }

  // Helpers
  isOverdue(): boolean {
    const due = this.card()?.dueDate;
    if (!due) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(due) < today;
  }

  completedCount(): number {
    return this.card()?.checklist.filter((i) => i.completed).length ?? 0;
  }

  checklistPercent(): number {
    const total = this.card()?.checklist.length ?? 0;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  }

  labelBarClass(color: string): string {
    const map: Record<string, string> = {
      blue: 'bg-blue-600',
      emerald: 'bg-emerald-600',
      amber: 'bg-amber-500',
      rose: 'bg-rose-600',
      slate: 'bg-slate-600',
    };
    return map[color] ?? 'bg-slate-600';
  }
}
