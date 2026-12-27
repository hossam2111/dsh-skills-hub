# Muse catalog integration
Source review: Muse coordination repo commit e61095bc71b5b0b62f1489a7ca253ad9ccbc7823. Dot local 1.4.0 base: 7b693f1. Existing installed-skill taxonomy and configuration unchanged.
- 10 sources and five discovery plans served by the same service to ZadLoop, standalone and VS Code. All are candidate/reference only.
- Review evidence is deliberately absent: a reported license, SHA or source reputation is not a verified gate. Approved status is rejected until per-skill-path, exact-commit audit and explicit activation workflow are implemented.
- Discovery sources open repo links to inspect; nothing is downloaded or applied automatically. Existing manual import remains available.
- Source labels and discovery-plan headings support Arabic/English, while source IDs and declared licenses are preserved.
- Next: independently verify each source's exact path, license and scripts; scanner in isolated offline/no-LLM mode where possible; store immutable review artifacts and release only individual reviewed skills. Do not run downloaded scripts as part of discovery.
