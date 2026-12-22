LIB/CONTROLLER - Schnittstellen und Seiten
Sinn: Nimmt Anfragen an, prüft Rechte, antwortet. Rechenarbeit gehört nach lib/Service/.
Liest aus: lib/Service/, templates/ und der Datenbank.
Genutzt von: js/ (Adressen /api/...) und dem Browser.
Regel: Routen stehen als FrontpageRoute direkt an der Methode. Eingaben immer prüfen.
/api/players sucht Nextcloud-Benutzer und bleibt von der künftigen GM-Suche getrennt.
