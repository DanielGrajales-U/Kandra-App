import { DatePipe } from "@angular/common";
import { Component, inject, type OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import type { AuditActionType, AuditLog } from "../../core/models/AuditLog";
import { AuditService } from "../../core/services/AuditService";

@Component({
	selector: "app-audit",
	imports: [FormsModule, DatePipe],
	templateUrl: "./audit.html",
})
export class AuditPage implements OnInit {
	private readonly route = inject(ActivatedRoute);
	private readonly auditService = inject(AuditService);

	private boardId = "";
	readonly logs = signal<AuditLog[]>([]);

	searchQuery = "";
	actionFilter: AuditActionType | "" = "";

	ngOnInit() {
		this.boardId = this.route.parent?.snapshot.paramMap.get("boardId") ?? "";
		this.loadLogs();
	}

	loadLogs() {
		this.auditService
			.getLogs(this.boardId, {
				q: this.searchQuery,
				actionType: this.actionFilter,
			})
			.subscribe({
				next: (data) => this.logs.set(data),
			});
	}
}
