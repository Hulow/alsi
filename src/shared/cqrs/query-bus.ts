export interface QueryHandler<Q extends object, R> {
  execute(query: Q): Promise<R>;
}

type QueryConstructor = abstract new (...args: never[]) => object;

export class QueryBus {
  private readonly handlers = new Map<
    QueryConstructor,
    QueryHandler<object, unknown>
  >();

  register<Q extends object, R>(
    queryClass: abstract new (...args: never[]) => Q,
    handler: QueryHandler<Q, R>,
  ): void {
    this.handlers.set(
      queryClass as QueryConstructor,
      handler as unknown as QueryHandler<object, unknown>,
    );
  }

  async execute<R>(query: object): Promise<R> {
    const ctor = query.constructor as unknown as QueryConstructor;
    const handler = this.handlers.get(ctor);
    if (!handler) {
      const name = (query.constructor as { name?: string }).name ?? "anonymous";
      throw new Error(`No handler registered for query "${name}".`);
    }
    const result = await handler.execute(query);
    return result as R;
  }
}
