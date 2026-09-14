import {
   describe,
   expect,
   expectTypeOf,
   it } from 'vitest';

import type {
   ReadonlyDataProperties,
   ReadonlyDataPropertyKeys,
   ReadonlyProperties,
   ReadonlyPropertyKeys,
   WritableDataProperties,
   WritableDataPropertyKeys,
   WritableProperties,
   WritablePropertyKeys
} from '../../src';

class AccessorFixture
{
   writable = 1;

   optional?: string;

   readonly immutable: boolean = true;

   callback = (): void => {};

   readonly readonlyCallback = (): void => {};

   get getterOnly(): number
   {
      return this.writable;
   }

   get getterSetter(): number
   {
      return this.writable;
   }

   set getterSetter(value: number)
   {
      this.writable = value;
   }

   method(): string
   {
      return '';
   }
}

interface DataFixture
{
   value: string;

   optional?: number;

   readonly id: string;

   readonly created?: Date;

   callback: () => void;

   optionalCallback?: () => void;

   callableUnion: string | (() => void);

   readonly readonlyCallback: () => void;

   readonly readonlyCallableUnion: string | (() => void);

   unknownValue: unknown;

   anyValue: any;
}

declare const writableSymbol: unique symbol;

declare const readonlySymbol: unique symbol;

interface KeyFixture
{
   0: string;

   readonly 1: string;

   [writableSymbol]: number;

   readonly [readonlySymbol]: number;
}

let writableProperties: WritableProperties<AccessorFixture> = new AccessorFixture();

let readonlyProperties: ReadonlyProperties<AccessorFixture> = new AccessorFixture();

describe('WritablePropertyKeys', () =>
{
   it('includes writable fields, methods, function properties, and getter / setter accessors', () =>
   {
      expectTypeOf<
       WritablePropertyKeys<AccessorFixture>
      >().toEqualTypeOf<
       | 'writable'
       | 'optional'
       | 'callback'
       | 'getterSetter'
       | 'method'
      >();
   });

   it('supports numeric and symbol property keys', () =>
   {
      expectTypeOf<
       WritablePropertyKeys<KeyFixture>
      >().toEqualTypeOf<
       0 | typeof writableSymbol
      >();
   });
});

describe('ReadonlyPropertyKeys', () =>
{
   it('includes readonly fields, readonly function properties, and getter-only accessors', () =>
   {
      expectTypeOf<
       ReadonlyPropertyKeys<AccessorFixture>
      >().toEqualTypeOf<
       | 'immutable'
       | 'readonlyCallback'
       | 'getterOnly'
      >();
   });

   it('supports numeric and symbol property keys', () =>
   {
      expectTypeOf<
       ReadonlyPropertyKeys<KeyFixture>
      >().toEqualTypeOf<
       1 | typeof readonlySymbol
      >();
   });
});

describe('WritableProperties', () =>
{
   it('projects writable properties and preserves optional modifiers', () =>
   {
      expectTypeOf<
       WritableProperties<AccessorFixture>
      >().toEqualTypeOf<{
         writable: number;
         optional?: string;
         callback: () => void;
         getterSetter: number;
         method(): string;
      }>();
   });

   it('omits readonly and getter-only properties', () =>
   {
      expectTypeOf<
       WritableProperties<AccessorFixture>
      >().not.toHaveProperty('immutable');

      expectTypeOf<
       WritableProperties<AccessorFixture>
      >().not.toHaveProperty('readonlyCallback');

      expectTypeOf<
       WritableProperties<AccessorFixture>
      >().not.toHaveProperty('getterOnly');
   });

   it('permits assignment to projected properties', () =>
   {
      writableProperties.writable = 2;
      writableProperties.optional = 'updated';
      writableProperties.getterSetter = 3;
      writableProperties.callback = (): void => {};
   });
});

describe('ReadonlyProperties', () =>
{
   it('projects readonly properties and preserves readonly modifiers', () =>
   {
      expectTypeOf<
       ReadonlyProperties<AccessorFixture>
      >().toEqualTypeOf<{
         readonly immutable: boolean;
         readonly readonlyCallback: () => void;
         readonly getterOnly: number;
      }>();
   });

   it('omits writable properties', () =>
   {
      expectTypeOf<
       ReadonlyProperties<AccessorFixture>
      >().not.toHaveProperty('writable');

      expectTypeOf<
       ReadonlyProperties<AccessorFixture>
      >().not.toHaveProperty('getterSetter');

      expectTypeOf<
       ReadonlyProperties<AccessorFixture>
      >().not.toHaveProperty('method');
   });

   it('rejects assignment to projected properties', () =>
   {
      // Visual test
      expect(() =>
      {
         // @ts-expect-error Readonly properties cannot be assigned.
         readonlyProperties.immutable = false;

         // @ts-expect-error Getter-only accessors cannot be assigned.
         readonlyProperties.getterOnly = 2;

         // @ts-expect-error Readonly function properties cannot be assigned.
         readonlyProperties.readonlyCallback = (): void => {};
      }).toThrow();
   });
});

describe('WritableDataPropertyKeys', () =>
{
   it('includes writable non-callable properties', () =>
   {
      expectTypeOf<
       WritableDataPropertyKeys<DataFixture>
      >().toEqualTypeOf<
       'value' | 'optional' | 'unknownValue'
      >();
   });

   it('excludes callable, optionally callable, union-callable, and any properties', () =>
   {
      type Excluded = Extract<
       WritableDataPropertyKeys<DataFixture>,
       | 'callback'
       | 'optionalCallback'
       | 'callableUnion'
       | 'anyValue'
      >;

      expectTypeOf<Excluded>().toEqualTypeOf<never>();
   });
});

describe('ReadonlyDataPropertyKeys', () =>
{
   it('includes readonly non-callable properties', () =>
   {
      expectTypeOf<
       ReadonlyDataPropertyKeys<DataFixture>
      >().toEqualTypeOf<
       'id' | 'created'
      >();
   });

   it('excludes readonly callable and union-callable properties', () =>
   {
      type Excluded = Extract<
       ReadonlyDataPropertyKeys<DataFixture>,
       | 'readonlyCallback'
       | 'readonlyCallableUnion'
      >;

      expectTypeOf<Excluded>().toEqualTypeOf<never>();
   });
});

describe('WritableDataProperties', () =>
{
   it('projects writable non-callable properties and preserves optional modifiers', () =>
   {
      expectTypeOf<
       WritableDataProperties<AccessorFixture>
      >().toEqualTypeOf<{
         writable: number;
         optional?: string;
         getterSetter: number;
      }>();
   });

   it('projects writable non-callable properties and preserves optional modifiers', () =>
   {
      expectTypeOf<
       WritableDataProperties<DataFixture>
      >().toEqualTypeOf<{
         value: string;
         optional?: number;
         unknownValue: unknown;
      }>();
   });
});

describe('ReadonlyDataProperties', () =>
{
   it('projects readonly non-callable properties and preserves modifiers', () =>
   {
      expectTypeOf<
       ReadonlyDataProperties<DataFixture>
      >().toEqualTypeOf<{
         readonly id: string;
         readonly created?: Date;
      }>();
   });
});
