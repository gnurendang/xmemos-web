# Local Container Development (`docs/CONTAINER_DEV.md`)

`compose.yaml` provides a reproducible `node:24-slim` development environment (`xmemos-web-dev`) compatible with both **Podman** and **Docker**.

## Quick Start

```bash
podman compose up
# or
docker compose up
```

The dev server starts on `http://localhost:4321` with named volumes (`xmemos_node_modules` and `xmemos_pnpm_store`) so host `node_modules` stays clean.

## Resetting Container & Volumes

```bash
podman compose down -v
```

## Non-systemd Linux Hosts (Devuan runit, MX Linux SysVinit, OpenRC)

If `podman compose up` reports a missing socket:

```bash
mkdir -p "/run/user/$(id -u)/podman"
podman system service --time=0 "unix:///run/user/$(id -u)/podman/podman.sock" &
podman compose up
```

Or use `podman-compose up` directly without a daemon socket.
