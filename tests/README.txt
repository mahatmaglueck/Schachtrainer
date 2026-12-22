TESTS - automatische Prüfungen
Sinn: Prüft Logik, Oberfläche, Übersetzungen, Design und Installation. Kein App-Code.
Liest aus: src/, js/, templates/, lib/, data/, l10n/, docs/ und tools/.
Genutzt von: .github/workflows/check.yml bei jedem Push und vor jedem Release.
Regel: Tests nicht abschwächen, keine Ausnahmelisten. Zu jeder Regel gehört eine Gegenprobe.
Wird nicht mit der App ausgeliefert. Browsertests brauchen "npm ci --prefix tests".
