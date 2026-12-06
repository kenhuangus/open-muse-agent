.PHONY: install build test test-e2e dev up down migrate detect-env

install:
	pnpm install

build:
	pnpm build

test:
	pnpm test

test-e2e:
	pnpm build && pnpm test:e2e

dev:
	pnpm dev

up:
	docker compose -f infrastructure/docker/docker-compose.yml up -d --build

down:
	docker compose -f infrastructure/docker/docker-compose.yml down

migrate:
	pnpm db:migrate

detect-env:
	powershell -NoProfile -ExecutionPolicy Bypass -File infrastructure/scripts/detect-env.ps1