import type {
	HttpErrorResponse,
	HttpInterceptorFn,
} from "@angular/common/http";
import { inject } from "@angular/core";
import { catchError, throwError } from "rxjs";
import { AuthService } from "../services/AuthService";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
	const auth = inject(AuthService);
	const token = auth.getToken();

	const authReq = token
		? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
		: req;

	return next(authReq).pipe(
		catchError((err: HttpErrorResponse) => {
			const isAuthEndpoint =
				req.url.includes("/auth/login") || req.url.includes("/auth/register");

			if (err.status === 401 && !isAuthEndpoint) {
				auth.logout();
			}
			return throwError(() => err);
		}),
	);
};
