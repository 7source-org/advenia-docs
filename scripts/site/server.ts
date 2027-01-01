import { spawn } from "node:child_process";
import { createServer, type AddressInfo } from "node:net";

export interface LocalSite {
    baseUrl: string;
    stop: () => Promise<void>;
}

async function getFreePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.on("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address() as AddressInfo;
            server.close(() => resolve(port));
        });
    });
}

/** Serves the production build on a free port. */
export async function startLocalSite(): Promise<LocalSite> {
    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
        stdio: ["ignore", "ignore", "pipe"],
    });
    const exited = new Promise<void>((resolve) => server.once("exit", () => resolve()));
    let log = "";
    server.stderr.on("data", (chunk) => (log += chunk));

    const stop = async () => {
        server.kill();
        await exited;
    };

    for (let attempt = 0; attempt < 80 && server.exitCode === null; attempt += 1) {
        const ready = await fetch(`${baseUrl}/en`).then(
            (response) => response.ok,
            () => false,
        );
        if (ready) return { baseUrl, stop };
        await new Promise((resolve) => setTimeout(resolve, 250));
    }
    await stop();
    throw new Error(`The local site did not start. Run npm run build first.\n${log}`);
}
