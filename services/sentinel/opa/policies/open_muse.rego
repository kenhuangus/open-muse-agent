# Open-Muse Sentinel OPA bundle (MAESTRO L6)
# Sidecar loads this package; in-process mirror: services/sentinel/src/opa-bundle.ts
package open_muse.sentinel

default allow := false

deny[msg] {
  input.toolId == "credential_access"
  msg := "Credential store is not callable by the reasoning agent"
}

deny[msg] {
  input.toolId == "bash"
  msg := "Shell execution is not permitted for the primary agent"
}

deny[msg] {
  input.actionType == "shell_exec"
  msg := "Shell execution is not permitted for the primary agent"
}

deny[msg] {
  input.offlineMode == true
  startswith(capability, "network:")
  capability := input.requiredCapabilities[_]
  msg := "Offline mode: network capabilities disabled"
}

deny[msg] {
  startswith(input.targetResource, "file:")
  msg := "Blocked URL scheme"
}

deny[msg] {
  host := host_from_url(input.targetResource)
  host == "localhost"
  msg := "Navigation to local/internal hosts is not permitted"
}

allow {
  count(deny) == 0
}

host_from_url(url) = host {
  startswith(url, "http")
  parts := split(url, "/")
  count(parts) >= 3
  hostport := parts[2]
  host := split(hostport, ":")[0]
}
