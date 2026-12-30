export class ProviderManager {
  constructor(providers = []) {
    this.providers = [...providers].sort((a, b) => a.priority - b.priority);
    this.health = new Map();
  }

  getActiveProviders() {
    return this.providers.filter((p) => p.enabled);
  }

  async executeWithFailover(methodName, ...args) {
    const errors = [];

    for (const provider of this.getActiveProviders()) {
      if (typeof provider[methodName] !== "function") continue;
      try {
        const result = await provider[methodName](...args);
        this.health.set(provider.name, {
          ok: true,
          lastSuccessAt: new Date().toISOString(),
          lastError: null
        });
        return { provider: provider.name, data: result, errors };
      } catch (err) {
        this.health.set(provider.name, {
          ok: false,
          lastFailedAt: new Date().toISOString(),
          lastError: err.message
        });
        errors.push({ provider: provider.name, message: err.message });
      }
    }

    const combined = new Error(
      `All providers failed for ${methodName}: ${errors.map((e) => `${e.provider} (${e.message})`).join("; ")}`
    );
    combined.errors = errors;
    throw combined;
  }
}