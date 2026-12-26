# lib/Controller · Schnittstellen und Seiten

<!-- Weg -->
[Schachtrainer](../../README.md) › [lib](../README.md)
<!-- /Weg -->

- **Sinn:** Nimmt Anfragen an, prüft Rechte, antwortet. Rechenarbeit gehört nach [lib/Service/](../Service/README.md).
- **Liest aus:** [lib/Service/](../Service/README.md), [templates/](../../templates/README.md) und der Datenbank.
- **Genutzt von:** [js/](../../js/README.md) (Adressen /api/...) und dem Browser.
- **Regel:** Routen stehen als FrontpageRoute direkt an der Methode. Eingaben immer prüfen. /api/players sucht Nextcloud-Benutzer und bleibt von der künftigen GM-Suche getrennt.
