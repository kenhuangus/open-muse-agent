# Open-Muse remote access (Tailscale / WireGuard)

PRD §26 / Phase E7 — keep the API and UI off the public internet; reach them only over an overlay VPN.

## Tailscale (recommended on DGX Spark)

1. Install Tailscale on the Spark and on your laptop (`tailscale up`).
2. Bind Open-Muse to the Tailscale IP or `0.0.0.0` with firewall limited to the tailnet:
   - `OPEN_MUSE_API_HOST=0.0.0.0`
   - `OPEN_MUSE_WEB_ORIGIN=http://<spark-magicdns>:3000`
3. Optional Funnel/Serve only if you accept broader exposure; prefer MagicDNS peers only.
4. Confirm: `curl http://<spark-tailnet-ip>:8787/health` from a peer device.

## WireGuard

1. Run a WireGuard interface on the Spark (`wg0`) with a private `/24`.
2. Peer your laptop; route only the Spark LAN/Tailscale-equivalent addresses.
3. Point `OPEN_MUSE_WEB_ORIGIN` and browser clients at `http://<wg-spark-ip>:3000`.
4. Do not publish `8787`/`3000` on the WAN-facing NIC.

## Checklist

- [ ] Overlay up (Tailscale or WireGuard)
- [ ] Postgres/Redis bound to localhost or docker network only
- [ ] Sentinel + API reachable from laptop over overlay
- [ ] Dev auth (`OPEN_MUSE_DEV_AUTH=1`) enabled only on trusted overlays
