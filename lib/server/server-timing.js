import "server-only";
import { performance } from "node:perf_hooks";

export function createServerTimer() {
  const measurements = [];

  return {
    async measure(name, operation) {
      const start = performance.now();
      try {
        return await operation();
      } finally {
        measurements.push(`${name};dur=${(performance.now() - start).toFixed(1)}`);
      }
    },
    header() {
      return measurements.join(", ");
    },
  };
}
