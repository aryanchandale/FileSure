# FileSure: company story

Turns a company's filings into a plain-English history. The supplied company and figures are fictional.

## Run it

Needs Node.js 22.12 or later.

    npm ci
    npm run dev       # http://localhost:5173
    npm test
    npm run build
    npm run preview

## Layout

    src/data         raw filings (never edited), types, loader
    src/domain       pure calculations and their tests
    src/lib          formatting
    src/components   layout, reusable ui, page sections

Data flows one way: data → domain → components. Components never read the JSON directly.

## Status

Done: shell, navigation, design tokens, company header, Card, Section and Badge.

Also done: summary, highlights, chart, timeline, observations, source drawer.
