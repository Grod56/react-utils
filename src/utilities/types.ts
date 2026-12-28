import type { Model, ModelView } from "@mvc-react/mvc";

export type TypeDiff<
	T extends Record<string, unknown>,
	U extends Record<string, unknown>,
> = { [K in Exclude<keyof T, keyof U>]: K extends keyof U ? never : T[K] };

export type ReplaceModelViewPropertyType<
	M extends Model<V>,
	P extends keyof V,
	T,
	V extends ModelView = ModelView,
> = {
	[A in keyof M]: A extends "modelView"
		?
				| ReplacePropertyType<NonNullable<M[A]>, P, T>
				| Exclude<M[A], NonNullable<M[A]>>
		: M[A];
};

type ToggleOptional<
	T extends Record<string, unknown>,
	P extends keyof T,
	V extends boolean,
> = V extends true
	? { [K in P]?: T[K] } & Omit<T, P>
	: { [K in P]-?: T[K] } & Omit<T, P>;

export type MakeOptional<
	T extends Record<string, unknown>,
	P extends keyof T,
> = ToggleOptional<T, P, true>;

export type MakeRequired<
	T extends Record<string, unknown>,
	P extends keyof T,
> = ToggleOptional<T, P, false>;

export type SelectByDiscriminator<
	T extends Record<string, unknown>,
	K extends keyof T,
	U extends string,
> = U extends T[K] ? Unravel<Extract<T, Record<K, U>>> : never;

export type Unravel<T> = { [K in keyof T]: T[K] };

export type RenameProperty<
	T extends Record<string, unknown>,
	O extends keyof T,
	N extends string,
> = Omit<T, O> & { [K in N]: T[O] };

export type ReplacePropertyType<
	T extends Record<string, unknown>,
	K extends keyof T,
	N,
> = { [P in keyof T]: P extends K ? N : T[P] } & {};

export type ReplacePropertyTypes<
	T extends Record<string, unknown>,
	N extends [keyof T, unknown][],
> = Omit<T, N[number][0]> & {
	[P in N[number][0]]: N[number][1];
};

export type Notification<T> = {
	type: T;
	message?: string;
};

export type ShareData = {
	title: string;
	url: string;
	text?: string;
};

export type Options<T extends Record<string, unknown>> = {
	options?: Partial<T>;
};

export type StatusNotification = Notification<
	"success" | "pending" | "info" | "failure"
>;
