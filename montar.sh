#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -m armazem.carregar
(cd transformacao && DBT_PROFILES_DIR=. dbt build --quiet)
python3 -m armazem.site
