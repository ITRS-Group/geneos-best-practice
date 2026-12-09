PDF_IMAGE ?= geneos-best-practice-docs
PDF_OUTPUT ?= pdf
PDF_SUBDIRS ?=
PDF_TARGET ?= all

.PHONY: pdf book pdf-image pdf-test pdf-clean

pdf: pdf-image
	mkdir -p "$(PDF_OUTPUT)"
	docker run --rm \
		--user "$$(id -u):$$(id -g)" \
		--mount type=bind,source="$(CURDIR)",target=/work,readonly \
		--mount type=bind,source="$(CURDIR)/$(PDF_OUTPUT)",target=/output \
		--env HOME=/tmp \
		--env PDF_SUBDIRS="$(PDF_SUBDIRS)" \
		--env PDF_TARGET="$(PDF_TARGET)" \
		"$(PDF_IMAGE)"

book:
	$(MAKE) pdf PDF_TARGET=book

pdf-image:
	docker build --tag "$(PDF_IMAGE)" .

pdf-test: pdf-image
	docker run --rm --entrypoint sh "$(PDF_IMAGE)" \
		-c 'node --test /app/pdf/prepare.test.cjs && sh -n /app/pdf/build-pdfs.sh'

pdf-clean:
	rm -rf "$(PDF_OUTPUT)"
