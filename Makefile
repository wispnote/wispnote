.PHONY: dev up down logs restart test clean desktop-release

dev: up
	cd apps/desktop && ([ -d node_modules ] || npm install) && npm run dev

up:
	docker compose up -d --build --wait

down:
	docker compose down

logs:
	docker compose logs -f backend analyzer mcp

restart:
	docker compose restart backend analyzer mcp

test:
	cd apps/backend && ./mvnw -q clean verify
	cd apps/analyzer && ./mvnw -q clean verify
	cd apps/mcp && ([ -x node_modules/.bin/tsc ] || npm ci) && npm run typecheck && npm run lint

clean:
	docker compose down -v

desktop-release:
	apps/desktop/scripts/release.sh $(VERSION)
