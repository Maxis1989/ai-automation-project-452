.PHONY: install lint test deploy

install:
	npm ci

lint:
	npm run lint

test:
	npm test

deploy:
	$(if $(and $(strip $(CALDAV_URL)),$(strip $(CALDAV_USER)),$(strip $(CALDAV_PASSWORD))),,@$(error Set CALDAV_URL, CALDAV_USER, and CALDAV_PASSWORD before deploying))
	python package_function.py
	@yc serverless function version create --function-name booking --runtime nodejs22 --entrypoint index.handler --memory 128m --execution-timeout 10s --environment "CALDAV_URL=$(CALDAV_URL),CALDAV_USER=$(CALDAV_USER),CALDAV_PASSWORD=$(CALDAV_PASSWORD)" --source-path function.zip
