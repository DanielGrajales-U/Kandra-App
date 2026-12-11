import { inject } from "@angular/core";
import { type CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/AuthService";

export const authGuard: CanActivateFn = () => {
	const auth = inject(AuthService);
	const router = inject(Router);

	if (auth.getToken()) {
		return true;
	}
	return router.createUrlTree(["/auth"]);
};

export const guestGuard: CanActivateFn = () => {
	const auth = inject(AuthService);
	const router = inject(Router);

	if (!auth.getToken()) {
		return true;
	}
	return router.createUrlTree(["/boards"]);
};
