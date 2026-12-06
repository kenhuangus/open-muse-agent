import type { Redis } from "ioredis";
import { museEnvBool } from "../env.js";

function flagPrefix(): string {
  if (process.env.OPEN_MUSE_E2E === "1" || process.env.OPEN_MUST_E2E === "1") {
    return "open-muse:e2e:flags:";
  }
  return "open-muse:flags:";
}

function keyEstop(): string {
  return `${flagPrefix()}emergency_stop`;
}
function keyOffline(): string {
  return `${flagPrefix()}offline_mode`;
}

export class SystemFlags {
  constructor(private readonly redis: Redis) {}

  async get(): Promise<{ emergencyStop: boolean; offlineMode: boolean }> {
    const [estop, offline] = await this.redis.mget(keyEstop(), keyOffline());
    return {
      emergencyStop:
        estop === "1" ||
        museEnvBool("OPEN_MUSE_EMERGENCY_STOP", "OPEN_MUST_EMERGENCY_STOP"),
      offlineMode:
        offline === "1" ||
        museEnvBool("OPEN_MUSE_OFFLINE_MODE", "OPEN_MUST_OFFLINE_MODE"),
    };
  }

  async set(patch: {
    emergencyStop?: boolean;
    offlineMode?: boolean;
  }): Promise<{ emergencyStop: boolean; offlineMode: boolean }> {
    if (patch.emergencyStop !== undefined) {
      await this.redis.set(keyEstop(), patch.emergencyStop ? "1" : "0");
    }
    if (patch.offlineMode !== undefined) {
      await this.redis.set(keyOffline(), patch.offlineMode ? "1" : "0");
    }
    return this.get();
  }
}