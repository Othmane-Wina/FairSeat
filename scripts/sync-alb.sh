#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TERRAFORM_DIR="${REPO_ROOT}/terraform"
AXIOS_FILE="${REPO_ROOT}/fairseat-frontend/src/services/api/axios.ts"

if ! command -v terraform >/dev/null 2>&1; then
  echo "Error: terraform is not installed or not in PATH." >&2
  exit 1
fi

if [[ ! -f "${AXIOS_FILE}" ]]; then
  echo "Error: ${AXIOS_FILE} not found." >&2
  exit 1
fi

ALB_URL="$(terraform -chdir="${TERRAFORM_DIR}" output -raw alb_dns_name)"
if [[ -z "${ALB_URL}" ]]; then
  echo "Error: alb_dns_name output is empty. Run 'terraform apply' first." >&2
  exit 1
fi

# Strip protocol and any trailing slash to extract the hostname
ALB_HOST="${ALB_URL#http://}"
ALB_HOST="${ALB_HOST#https://}"
ALB_HOST="${ALB_HOST%%/*}"

# Update HOST and GATEWAY_PORT in axios.ts
sed -i -E "s|^const HOST = '.*';|const HOST = '${ALB_HOST}';|" "${AXIOS_FILE}"
sed -i -E "s|^const GATEWAY_PORT = [0-9]+;|const GATEWAY_PORT = 80;|" "${AXIOS_FILE}"

echo "Updated ${AXIOS_FILE}:"
grep -E "^const (HOST|GATEWAY_PORT) =" "${AXIOS_FILE}"
