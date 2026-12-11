# Build PDFs with the same Puppeteer, Markdown, GitHub alert, Mermaid, Barlow
# font and print stylesheet pipeline used by Cordial.
FROM node:24

ENV NODE_ENV=production
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable
ENV NODE_PATH=/usr/local/lib/node_modules
ENV MDPDF_STYLES=/app/pdf/print.css

RUN --mount=type=cache,id=docs-apt-cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,id=docs-apt-lists,target=/var/lib/apt/lists,sharing=locked \
    set -eux; \
    rm -f /etc/apt/apt.conf.d/docker-clean; \
    apt-get update; \
    apt-get -o APT::Keep-Downloaded-Packages=true install -y --no-install-recommends \
        wget \
        gnupg; \
    install -d -m 0755 /etc/apt/keyrings; \
    wget -q -O - https://dl.google.com/linux/linux_signing_key.pub \
        | gpg --dearmor -o /etc/apt/keyrings/google-chrome.gpg; \
    echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main" \
        > /etc/apt/sources.list.d/google.list; \
    apt-get update; \
    apt-get -o APT::Keep-Downloaded-Packages=true install -y --no-install-recommends \
        fonts-dejavu-core \
        fonts-freefont-ttf \
        fonts-ipafont-gothic \
        fonts-kacst \
        fonts-noto-color-emoji \
        fonts-thai-tlwg \
        fonts-wqy-zenhei \
        google-chrome-stable \
        libasound2 \
        libatk1.0-0 \
        libatk-bridge2.0-0 \
        libcups2 \
        libdrm2 \
        libgbm1 \
        libnspr4 \
        libnss3 \
        libxcomposite1 \
        libxdamage1 \
        libxfixes3 \
        libxkbcommon0 \
        libxrandr2 \
        libxss1 \
        ghostscript \
        poppler-utils \
        qpdf

RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    set -eux; \
    mkdir -p /app/node_modules; \
    npm install --prefer-offline --global \
        git+https://github.com/elliotblackburn/mdpdf.git#3.0.4 \
        @mermaid-js/mermaid-cli \
        markdown-it@14.1.0 \
        pagefind \
        puppeteer-core@24

# Barlow is used on the ITRS documentation site and licensed under the SIL OFL.
RUN set -eux; \
    mkdir -p /usr/local/share/fonts/barlow; \
    for file in Barlow-Regular.ttf Barlow-Italic.ttf Barlow-Bold.ttf Barlow-BoldItalic.ttf OFL.txt; do \
        wget -q -O "/usr/local/share/fonts/barlow/$file" \
            "https://raw.githubusercontent.com/google/fonts/89f5431ff0db41bd2fe3f7ba21a723a01622428b/ofl/barlow/$file"; \
    done; \
    fc-cache -f /usr/local/share/fonts/barlow

COPY utils/pdf /app/pdf
COPY utils/site /app/site
RUN chmod +x /app/pdf/build-pdfs.sh /app/pdf/render.cjs /app/site/build-site.sh /app/site/site.cjs

ENTRYPOINT ["/app/pdf/build-pdfs.sh"]
