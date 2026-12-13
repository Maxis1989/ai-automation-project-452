.PHONY: install lint test deploy

install:
	npm ci

lint:
	npm run lint

test:
	npm test

deploy:
	$(if $(and $(strip $(CALDAV_URL)),$(strip $(CALDAV_USER)),$(strip $(CALDAV_PASSWORD)),$(strip $(ALLOWED_ORIGIN))),,@$(error Set CALDAV_URL, CALDAV_USER, CALDAV_PASSWORD, and ALLOWED_ORIGIN before deploying))
	python package_function.py
	@yc serverless function version create --function-name booking --runtime nodejs22 --entrypoint index.handler --memory 128m --execution-timeout 10s --environment "CALDAV_URL=$(CALDAV_URL),CALDAV_USER=$(CALDAV_USER),CALDAV_PASSWORD=$(CALDAV_PASSWORD),ALLOWED_ORIGIN=$(ALLOWED_ORIGIN)" --source-path function.zip
