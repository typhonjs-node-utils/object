/**
 * Tests whether two types are identical.
 *
 * @typeParam A - First type.
 * @typeParam B - Second type.
 * @typeParam Equal - Result when the types are identical.
 * @typeParam NotEqual - Result when the types differ.
 */
type IfTypeEqual<A, B, Equal = true, NotEqual = false> =
 (<T>() => T extends A ? 1 : 2) extends
  (<T>() => T extends B ? 1 : 2)
  ? Equal
  : NotEqual;

/**
 * Tests whether `T` is `any`.
 *
 * @typeParam T - Type to inspect.
 */
type IsAny<T> = 0 extends (1 & T) ? true : false;

/**
 * Tests whether the non-nullish portion of `T` contains a callable type.
 *
 * `any` is conservatively treated as callable because it may represent a
 * callable value.
 *
 * @typeParam T - Type to inspect.
 */
type ContainsCallable<T> =
 IsAny<T> extends true
  ? true
  : Extract<
   NonNullable<T>,
   (...args: any[]) => unknown
  > extends never
   ? false
   : true;

/**
 * Produces the property keys of `T` that support assignment.
 *
 * Properties declared with `readonly` and getter-only accessors are excluded.
 * Getter / setter accessors, methods, and assignable function-valued properties
 * are included.
 *
 * @typeParam T - Object type to inspect.
 *
 * @example
 * ```ts
 * class Example
 * {
 *    value = 1;
 *
 *    readonly id = 'example';
 *
 *    get computed(): number
 *    {
 *       return this.value * 2;
 *    }
 *
 *    get configurable(): number
 *    {
 *       return this.value;
 *    }
 *
 *    set configurable(value: number)
 *    {
 *       this.value = value;
 *    }
 *
 *    reset(): void
 *    {
 *       this.value = 0;
 *    }
 * }
 *
 * type Keys = WritablePropertyKeys<Example>;
 * // "value" | "configurable" | "reset"
 * ```
 *
 * @category Object Properties
 */
export type WritablePropertyKeys<T extends object> = {
   [K in keyof T]-?: IfTypeEqual<
    { [P in K]: T[P] },
    { -readonly [P in K]: T[P] },
    K,
    never
   >
}[keyof T];

/**
 * Produces the property keys of `T` that do not support assignment.
 *
 * This includes explicitly readonly properties and getter-only accessors.
 *
 * @typeParam T - Object type to inspect.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    value: number;
 *    readonly id: string;
 * }
 *
 * type Keys = ReadonlyPropertyKeys<Example>;
 * // "id"
 * ```
 *
 * @category Object Properties
 */
export type ReadonlyPropertyKeys<T extends object> =
 Exclude<keyof T, WritablePropertyKeys<T>>;

/**
 * Projects `T` to an object containing only its writable properties.
 *
 * Property value types and optional modifiers are preserved. Methods and
 * writable function-valued properties are included.
 *
 * @typeParam T - Object type to project.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    value: number;
 *    optional?: boolean;
 *    readonly id: string;
 * }
 *
 * type Result = WritableProperties<Example>;
 *
 * // {
 * //    value: number;
 * //    optional?: boolean;
 * // }
 * ```
 *
 * @category Object Properties
 */
export type WritableProperties<T extends object> =
 Pick<T, WritablePropertyKeys<T>>;

/**
 * Projects `T` to an object containing only its readonly properties.
 *
 * Explicit readonly modifiers, getter-only accessors, optional modifiers, and
 * property value types are preserved.
 *
 * @typeParam T - Object type to project.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    value: number;
 *    readonly id: string;
 *    readonly created?: Date;
 * }
 *
 * type Result = ReadonlyProperties<Example>;
 *
 * // {
 * //    readonly id: string;
 * //    readonly created?: Date;
 * // }
 * ```
 *
 * @category Object Properties
 */
export type ReadonlyProperties<T extends object> =
 Pick<T, ReadonlyPropertyKeys<T>>;

/**
 * Produces the writable property keys of `T` whose value types contain no
 * callable member.
 *
 * Methods, function-valued properties, optional function-valued properties,
 * and unions containing a callable type are excluded. Properties typed as
 * `any` are also conservatively excluded.
 *
 * @typeParam T - Object type to inspect.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    value: number;
 *    callback: () => void;
 *    optionalCallback?: () => void;
 *    mixed: string | (() => void);
 * }
 *
 * type Keys = WritableDataPropertyKeys<Example>;
 * // "value"
 * ```
 *
 * @category Object Properties
 */
export type WritableDataPropertyKeys<T extends object> = {
   [K in WritablePropertyKeys<T>]-?:
   ContainsCallable<T[K]> extends true ? never : K
}[WritablePropertyKeys<T>];

/**
 * Produces the readonly property keys of `T` whose value types contain no
 * callable member.
 *
 * Readonly function-valued properties and readonly unions containing a
 * callable type are excluded. Properties typed as `any` are also
 * conservatively excluded.
 *
 * @typeParam T - Object type to inspect.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    readonly id: string;
 *    readonly callback: () => void;
 * }
 *
 * type Keys = ReadonlyDataPropertyKeys<Example>;
 * // "id"
 * ```
 *
 * @category Object Properties
 */
export type ReadonlyDataPropertyKeys<T extends object> = {
   [K in ReadonlyPropertyKeys<T>]-?:
   ContainsCallable<T[K]> extends true ? never : K
}[ReadonlyPropertyKeys<T>];

/**
 * Projects `T` to an object containing only its writable non-callable
 * properties.
 *
 * Property value types and optional modifiers are preserved.
 *
 * @typeParam T - Object type to project.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    value: number;
 *    optional?: string;
 *    callback: () => void;
 *    readonly id: string;
 * }
 *
 * type Result = WritableDataProperties<Example>;
 *
 * // {
 * //    value: number;
 * //    optional?: string;
 * // }
 * ```
 *
 * @category Object Properties
 */
export type WritableDataProperties<T extends object> =
 Pick<T, WritableDataPropertyKeys<T>>;

/**
 * Projects `T` to an object containing only its readonly non-callable
 * properties.
 *
 * Readonly modifiers, optional modifiers, and property value types are
 * preserved.
 *
 * @typeParam T - Object type to project.
 *
 * @example
 * ```ts
 * interface Example
 * {
 *    readonly id: string;
 *    readonly created?: Date;
 *    readonly callback: () => void;
 *    value: number;
 * }
 *
 * type Result = ReadonlyDataProperties<Example>;
 *
 * // {
 * //    readonly id: string;
 * //    readonly created?: Date;
 * // }
 * ```
 *
 * @category Object Properties
 */
export type ReadonlyDataProperties<T extends object> =
 Pick<T, ReadonlyDataPropertyKeys<T>>;
