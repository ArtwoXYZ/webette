/** Use the desktop's OpenSSH client. Never pass a password or start a remote shell. */
export type Transfer = (commands: string[]) => Promise<void>;
export type Destination = { alias: string; domain: string };

export function validDestination({ alias, domain }: Destination) {
  return typeof alias === "string" && /^[a-z0-9][a-z0-9._-]{0,62}$/i.test(alias) &&
    typeof domain === "string" && domain.length <= 253 && domain.includes(".") &&
    domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
}

export class ClientError extends Error {
  constructor(public reason: "client" | "account" | "connect") {
    super(reason);
  }
}

// Only tests supply an alternative config. The site and the webview cannot set it.
export async function connect(target: Destination, cwd: string, config?: string): Promise<Transfer> {
  if (!validDestination(target)) throw new ClientError("connect");
  const ssh = Bun.which("ssh");
  const sftp = Bun.which("sftp");
  if (!ssh || !sftp) throw new ClientError("client");
  const options = [
    ...(config ? ["-F", config] : []),
    "-oBatchMode=yes", "-oStrictHostKeyChecking=yes", "-oUpdateHostKeys=no",
    "-oPreferredAuthentications=publickey", "-oClearAllForwardings=yes",
    "-oForwardAgent=no", "-oPermitLocalCommand=no", "-oControlPath=none",
    "-oConnectTimeout=12", "-oServerAliveInterval=15", "-oServerAliveCountMax=2",
  ];

  // Check the effective login before making any connection, even for a review.
  const settings = Bun.spawn([ssh, "-G", ...options, target.alias], {
    cwd, stdin: "ignore", stdout: "pipe", stderr: "ignore", timeout: 15_000,
  });
  const user = /^user (\S+)$/m.exec(await new Response(settings.stdout).text())?.[1];
  if (await settings.exited !== 0 || !user) throw new ClientError("connect");
  if (/^(root|administrator|0)$/i.test(user)) throw new ClientError("account");

  return async commands => {
    const input = ["cd sites/" + target.domain, ...commands, ""].join("\n");
    const client = Bun.spawn([sftp, "-S", ssh, "-q", "-b", "-", ...options, "-oUser=" + user, target.alias], {
      cwd, stdin: new Blob([input]), stdout: "ignore", stderr: "ignore", timeout: 6 * 60_000,
    });
    if (await client.exited !== 0) throw new ClientError("connect");
  };
}
