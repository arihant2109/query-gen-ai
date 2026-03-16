export class IDManager {
  private counters = new Map<string, number>()

  initialize(entityType: string, startId: number): void {
    this.counters.set(entityType, startId)
  }

  getNext(entityType: string): number {
    const current = this.counters.get(entityType) ?? 1000
    this.counters.set(entityType, current + 1)
    return current
  }

  setCustom(entityType: string, id: number): void {
    const existing = this.counters.get(entityType) ?? 0
    this.counters.set(entityType, Math.max(id, existing))
  }
}

