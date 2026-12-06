package openmust.sentinel

default allow := false

# Supplemental OPA policies; primary enforcement lives in the Sentinel service for bootstrap.

allow {
  input.action_type == "http_get"
  input.data_sensitivity != "secret"
}