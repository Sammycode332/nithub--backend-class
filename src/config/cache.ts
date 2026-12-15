import NodeCache from "node-cache";

// One cache for the whole app, kept in this server's memory.
// stdTTL: entries expire after 60 seconds.
// checkperiod: every 120 seconds node-cache removes expired entries.
export const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

// Each user's task lists are stored under keys that start with "tasks:<userId>:"
export const userTasksKeyPrefix = (userId: number) => `tasks:${userId}:`;

// Remove every cached task list for these users (call after a task changes)
export const clearUserTasksCache = (...userIds: number[]) => {
    const prefixes = userIds.map(userTasksKeyPrefix);
    const keys = cache.keys().filter((key) => prefixes.some((p) => key.startsWith(p)));
    cache.del(keys);
};
