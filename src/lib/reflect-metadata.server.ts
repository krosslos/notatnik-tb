// Reflect metadata support required by tsyringe, used by SimpleWebAuthn's X.509
// helpers. This separate local module prevents the production bundler from grouping
// the polyfill with the very dependency that needs it to be installed first.

type MetadataTarget = object;
type MetadataPropertyKey = string | symbol | undefined;
type MetadataDecorator = (
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
  descriptor?: PropertyDescriptor,
) => unknown;

type ReflectWithMetadata = typeof Reflect & {
  decorate?: (
    decorators: readonly MetadataDecorator[],
    target: MetadataTarget,
    propertyKey?: MetadataPropertyKey,
    descriptor?: PropertyDescriptor | null,
  ) => unknown;
  metadata?: (metadataKey: unknown, metadataValue: unknown) => MetadataDecorator;
  defineMetadata?: (
    metadataKey: unknown,
    metadataValue: unknown,
    target: MetadataTarget,
    propertyKey?: MetadataPropertyKey,
  ) => void;
  getMetadata?: (
    metadataKey: unknown,
    target: MetadataTarget,
    propertyKey?: MetadataPropertyKey,
  ) => unknown;
  getOwnMetadata?: (
    metadataKey: unknown,
    target: MetadataTarget,
    propertyKey?: MetadataPropertyKey,
  ) => unknown;
};

const metadataStore = new WeakMap<
  MetadataTarget,
  Map<MetadataPropertyKey, Map<unknown, unknown>>
>();

function defineMetadata(
  metadataKey: unknown,
  metadataValue: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
) {
  let targetMetadata = metadataStore.get(target);
  if (!targetMetadata) {
    targetMetadata = new Map();
    metadataStore.set(target, targetMetadata);
  }
  let propertyMetadata = targetMetadata.get(propertyKey);
  if (!propertyMetadata) {
    propertyMetadata = new Map();
    targetMetadata.set(propertyKey, propertyMetadata);
  }
  propertyMetadata.set(metadataKey, metadataValue);
}

function getOwnMetadata(
  metadataKey: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
) {
  return metadataStore.get(target)?.get(propertyKey)?.get(metadataKey);
}

function getMetadata(
  metadataKey: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
): unknown {
  let current: MetadataTarget | null = target;
  while (current) {
    const value = getOwnMetadata(metadataKey, current, propertyKey);
    if (value !== undefined) return value;
    current = Object.getPrototypeOf(current) as MetadataTarget | null;
  }
  return undefined;
}

function hasOwnMetadata(
  metadataKey: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
) {
  return metadataStore.get(target)?.get(propertyKey)?.has(metadataKey) ?? false;
}

function hasMetadata(
  metadataKey: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
): boolean {
  let current: MetadataTarget | null = target;
  while (current) {
    if (hasOwnMetadata(metadataKey, current, propertyKey)) return true;
    current = Object.getPrototypeOf(current) as MetadataTarget | null;
  }
  return false;
}

function getOwnMetadataKeys(target: MetadataTarget, propertyKey?: MetadataPropertyKey) {
  return Array.from(metadataStore.get(target)?.get(propertyKey)?.keys() ?? []);
}

function getMetadataKeys(target: MetadataTarget, propertyKey?: MetadataPropertyKey) {
  const keys = new Set<unknown>();
  let current: MetadataTarget | null = target;
  while (current) {
    for (const key of getOwnMetadataKeys(current, propertyKey)) keys.add(key);
    current = Object.getPrototypeOf(current) as MetadataTarget | null;
  }
  return Array.from(keys);
}

function deleteMetadata(
  metadataKey: unknown,
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
) {
  return metadataStore.get(target)?.get(propertyKey)?.delete(metadataKey) ?? false;
}

function metadata(metadataKey: unknown, metadataValue: unknown): MetadataDecorator {
  return (target, propertyKey) => {
    defineMetadata(metadataKey, metadataValue, target, propertyKey);
  };
}

function decorate(
  decorators: readonly MetadataDecorator[],
  target: MetadataTarget,
  propertyKey?: MetadataPropertyKey,
  descriptor?: PropertyDescriptor | null,
): unknown {
  if (propertyKey === undefined) {
    let constructor = target;
    for (let index = decorators.length - 1; index >= 0; index--) {
      const decorated = decorators[index]?.(constructor);
      if (decorated !== undefined) constructor = decorated as MetadataTarget;
    }
    return constructor;
  }

  let propertyDescriptor = descriptor ?? Object.getOwnPropertyDescriptor(target, propertyKey);
  for (let index = decorators.length - 1; index >= 0; index--) {
    const decorated = decorators[index]?.(target, propertyKey, propertyDescriptor);
    if (decorated !== undefined) propertyDescriptor = decorated as PropertyDescriptor;
  }
  return propertyDescriptor;
}

export function installReflectMetadata() {
  const reflect = Reflect as ReflectWithMetadata;
  if (
    typeof reflect.getMetadata === "function" &&
    typeof reflect.getOwnMetadata === "function"
  ) {
    return;
  }
  Object.defineProperties(Reflect, {
    decorate: { configurable: true, writable: true, value: decorate },
    metadata: { configurable: true, writable: true, value: metadata },
    defineMetadata: { configurable: true, writable: true, value: defineMetadata },
    getMetadata: { configurable: true, writable: true, value: getMetadata },
    getOwnMetadata: { configurable: true, writable: true, value: getOwnMetadata },
    getMetadataKeys: { configurable: true, writable: true, value: getMetadataKeys },
    getOwnMetadataKeys: { configurable: true, writable: true, value: getOwnMetadataKeys },
    hasMetadata: { configurable: true, writable: true, value: hasMetadata },
    hasOwnMetadata: { configurable: true, writable: true, value: hasOwnMetadata },
    deleteMetadata: { configurable: true, writable: true, value: deleteMetadata },
  });
}
