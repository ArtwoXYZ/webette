## Use the data

### Your whole site as data

Each build also writes the site as JSON in `_public/_model`: every section, page and file, with its address and its dates. Handy for search, feeds or other tools.

### A local API

`webette api` starts a small API on your computer to build, test and follow the logs from another program. The desktop app is built on it.

### Readable logs

Every step is logged in `.webette/logs.jsonl`, in English or French, and the files are easy to read for a script.
