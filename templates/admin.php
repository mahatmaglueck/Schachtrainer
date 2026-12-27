<?php
/** @var array $_ */
style('schachtrainer', 'settings');
?>
<div id="schachtrainer-admin" class="section">
	<h2>Schachtrainer</h2>

	<h3>Engine (optional)</h3>
	<p class="settings-hint">
		Ohne Engine läuft alles im Browser (Stockfish). Mit der <strong>Schachtrainer Engine</strong> (Docker/AppAPI, auf diesem
		oder einem anderen Server) kommen menschlich spielende Gegner (Maia) und Bots nach echten Spielern dazu.
		Die Engine erhält dafür Spielernamen und Zugfolgen; die Partien bleiben in dieser Nextcloud.
	</p>
	<?php if ($_['local']) { ?>
		<p><strong>Die Schachtrainer Engine ist auf dieser Nextcloud installiert und wird automatisch genutzt.</strong>
		Eine Adresse brauchst du nur, um stattdessen eine Engine auf einem anderen Server zu verwenden.</p>
	<?php } ?>
	<p>
		<label for="st-engine-url">Adresse der Engine</label><br>
		<input id="st-engine-url" type="url" data-st="wide" placeholder="https://cloud.example.org/index.php/apps/app_api/proxy/schachtrainer_engine"
			value="<?php p($_['engine_url']); ?>">
	</p>
	<p>
		<label for="st-engine-key">Zugangsschlüssel</label><br>
		<input id="st-engine-key" type="password" data-st="wide" autocomplete="off"
			placeholder="<?php p($_['has_key'] ? '•••••••• (gespeichert – leer lassen, um ihn zu behalten)' : 'ste_…'); ?>">
	</p>
	<p>
		<button id="st-engine-test">Verbindung testen</button>
		<span id="st-engine-res" role="status"></span>
	</p>
	<p class="settings-hint">Hier gehört die Adresse der <strong>Schachtrainer Engine</strong> hin (z. B. <code>http://192.168.1.20:8000</code>) – nicht die Adresse einer KI wie Ollama. Die KI wird in den Nextcloud-Einstellungen unter „Künstliche Intelligenz“ eingerichtet.</p>

	<h4>Großmeisterpartien</h4>
	<p class="settings-hint">
		Die Engine lädt die Spielerliste der FIDE und die Turnierpartien aller Großmeister aus den Übertragungen von Lichess
		(<a href="https://database.lichess.org/#broadcasts" target="_blank" rel="noreferrer noopener">database.lichess.org</a>, Lizenz CC BY-SA 4.0).
		Die Spielerliste allein hat etwa 43 MB. Damit findet die Suche schon alle Großmeister, nur noch ohne Partien.
		Mit den Partien sind es beim ersten Mal etwa 1 bis 1,5 GB. Die Dateien kommen nacheinander, die neuesten zuerst. Fertige Monate sind sofort nutzbar.
		Danach sieht die Engine einmal pro Woche nach neuen Partien. Antwortet die FIDE nicht, übernimmt die Engine die Großmeister aus den Partien.
	</p>
	<p>
		<button id="st-gm-players">Nur Spielerliste laden</button>
		<button id="st-gm-load">Spielerliste und Partien laden</button>
		<span id="st-gm-res" role="status"></span>
	</p>

	<h3>Partien auswerten</h3>
	<p class="settings-hint">
		„Deine Fehler“ und das Profil brauchen ausgewertete Partien. Das übernimmt eine Hintergrundaufgabe
		mit Stockfish – entweder einem auf diesem Server installierten (Debian/Ubuntu: <code>apt install stockfish</code>)
		oder, z. B. bei Nextcloud AIO, der Schachtrainer Engine. Ohne beides rechnet nur der Browser, solange die Seite offen ist.
	</p>
	<?php $st = $_['an_status']; ?>
	<p id="st-an-status"><strong><?php
		if ($st['backend'] === 'local') { p('✓ Stockfish auf diesem Server: ' . ($st['name'] ?: 'gefunden') . ' (' . $st['path'] . ')'); }
		elseif ($st['backend'] === 'engine') { p('✓ Kein lokales Stockfish – die Schachtrainer Engine wertet aus.'); }
		elseif ($st['backend'] === 'off') { p('Ausgeschaltet.'); }
		else { p('✗ Kein Stockfish gefunden und keine Engine eingerichtet' . ($st['proc_open'] ? '' : ' (proc_open ist auf diesem Server gesperrt)') . '.'); }
	?></strong></p>
	<?php if ($_['cron'] !== 'cron') { ?>
		<p class="settings-hint"><strong>Hinweis</strong> Hintergrundaufgaben laufen hier im Modus „<?php p($_['cron']); ?>“ – also nur, wenn jemand die Nextcloud geöffnet hat. Für echte Hintergrund-Auswertung unter „Grundeinstellungen → Hintergrundaufgaben“ <strong>Cron</strong> wählen.</p>
	<?php } ?>
	<p>
		<input id="st-an" type="checkbox" class="checkbox" <?php if ($_['analysis'] === 'on') { print_unescaped('checked'); } ?>>
		<label for="st-an">Partien im Hintergrund auswerten</label>
	</p>
	<p>
		<input id="st-tb" type="checkbox" class="checkbox" <?php if ($_['tablebase'] === 'on') { print_unescaped('checked'); } ?>>
		<label for="st-tb">Endspiele exakt prüfen (Endspieldatenbank von Lichess)</label>
	</p>
	<p class="settings-hint">Gilt für auffällige Züge mit höchstens sieben Figuren auf dem Brett, auch bei der Analyse im Browser. Übertragen wird nur die Stellung an tablebase.lichess.org, keine Namen und keine Partien. Ohne Häkchen rechnet Stockfish.</p>

	<details class="st-fine">
		<summary>Feineinstellungen</summary>
		<p>
			<label for="st-sf">Pfad zu Stockfish (leer = automatisch suchen)</label><br>
			<input id="st-sf" type="text" data-st="wide" placeholder="/usr/games/stockfish" value="<?php p($_['sf_path']); ?>">
		</p>
		<p>
			<label for="st-ms">Rechenzeit je Stellung (ms)</label>
			<input id="st-ms" type="number" min="50" max="1000" data-st="number" value="<?php p($_['analysis_ms']); ?>">
			&nbsp; <label for="st-budget">Höchstens Sekunden je Lauf (alle 5 Min.)</label>
			<input id="st-budget" type="number" min="30" max="280" data-st="number" value="<?php p($_['analysis_budget']); ?>">
		</p>
		<p class="settings-hint">Auf kleinen Servern (z. B. Raspberry Pi) die Sekunden je Lauf senken – dann dauert die Auswertung länger, belastet den Server aber weniger.</p>
	</details>

	<h3>KI-Trainer</h3>
	<p class="settings-hint">Der Chat mit dem Trainer nutzt die KI dieser Nextcloud (z. B. Nextcloud Assistant mit einem KI-Anbieter).</p>
	<p id="st-ai-status"><strong>Prüfe die KI dieser Nextcloud …</strong></p>
	<p>
		<button id="st-ai-test">KI testen</button>
		<span id="st-ai-res" role="status"></span>
	</p>
	<p>
		<input id="st-ai" type="checkbox" class="checkbox" <?php if ($_['ai'] === 'on') { print_unescaped('checked'); } ?>>
		<label for="st-ai">KI-Trainer anbieten</label>
	</p>
	<p>
		<label for="st-ai-limit">Anfragen pro Person und Tag</label>
		<input id="st-ai-limit" type="number" min="0" max="10000" data-st="number" value="<?php p($_['ai_daily_limit']); ?>">
	</p>

	<div class="st-savebar">
		<p>
			<button id="st-save" class="primary">Speichern und prüfen</button>
			<span id="st-msg"></span>
		</p>
		<p class="settings-hint">Speichert Engine, Auswertung und KI-Trainer. Alles darunter wirkt sofort oder hat einen eigenen Knopf.</p>
	</div>

	<h3>Stimmen</h3>
	<p class="settings-hint">
		Trainer und Gegner sprechen am Brett, Geschichten lassen sich vorlesen. Geholt werden nur Sprachen, die hier jemand benutzt. Das Paket aus dem App Store kommt ohne die
		Aufnahmen, weil es sonst zu groß wäre. Die Stimmen am Brett holt diese Nextcloud nach der Installation und nach jedem Update von selbst.
		Die Aufnahmen zum Vorlesen holt sie erst, wenn du sie hier lädst, rund 20 MB je Sprache. Danach sind sie für alle da und bleiben auch nach Updates aktuell. Beides kommt von
		<a href="https://github.com/mahatmaglueck/Schachtrainer/releases" target="_blank" rel="noreferrer noopener">github.com</a>, von dort kommt auch die App.
		Die Browser deiner Nutzer sprechen dabei nur mit dieser Nextcloud. Übertragen werden keine Daten über sie.
	</p>
	<p>
		<button id="st-voice-load" hidden>Jetzt laden</button>
		<span id="st-voice-res" role="status"></span>
	</p>

	<h3>Rätsel, Geschichten und WM-Partien</h3>
	<p class="settings-hint">
		Einmal am Tag sieht diese Nextcloud auf github.com nach, ob es Neues gibt. Frische Rätsel aus der freien Sammlung von Lichess kommen
		etwa einmal im Monat von selbst dazu (deutlich unter 1 MB), ohne dass die App ein Update braucht. Neue Geschichten für Gustavs Narrenkalender lädst du
		hier einzeln, danach haben sie alle. Es gilt nur, was richtig unterschrieben ist. Daten über die Nutzer werden nicht übertragen.
	</p>
	<div id="stp-packs" data-load>
		<h4>Neue Geschichten</h4>
		<ul id="stp-packs-list"></ul>
		<p id="stp-packs-state" role="status"></p>
	</div>
	<p><strong><?php p($_['puzzles'] ? '✓ Zusätzliche Rätsel: ' . number_format($_['puzzles']['count'], 0, ',', '.') . ', Stand ' . implode('/', array_reverse(explode('-', $_['puzzles']['stand']))) : 'Bisher nur die Rätsel aus dem App-Paket.'); ?></strong></p>

	<h4 id="st-wm">Weltmeisterschaften</h4>
	<p class="settings-hint">
		Fast 3.000 Partien der Weltmeisterschaften von 1886 bis 2024 zum Nachspielen, ohne Engine. Dieser Server holt sie einmal bei
		<a href="https://www.pgnmentor.com/files.html" target="_blank" rel="noreferrer noopener">PGN Mentor</a>, zusammen etwa 2 MB.
		Danach stehen sie für alle unter „Trainieren“ bereit. Übertragen wird nichts über euch.
	</p>
	<p>
		<button id="st-wm-load">WM-Partien laden</button>
		<span id="st-wm-res" role="status"></span>
	</p>

	<h3>Übersetzungen</h3>
	<p class="settings-hint">
		Alle Texte der App stehen in einer Tabelle – eine Zeile je Text, eine Spalte je Sprache. Hier kannst du Übersetzungen
		für diese Nextcloud verbessern; sie gelten sofort. Bitte schick gute Verbesserungen auch an das Projekt, damit alle etwas davon haben.
	</p>
	<p>
		<label for="st-l10n-lang">Sprache</label>
		<select id="st-l10n-lang"></select>
		<input id="st-l10n-q" type="search" placeholder="Suchen …" data-st="medium">
		<input id="st-l10n-only" type="checkbox" class="checkbox"><label for="st-l10n-only">nur fehlende und geänderte</label>
	</p>
	<div id="st-l10n-wrap" data-st="scroll">
		<table id="st-l10n" data-st="table"></table>
	</div>
	<p>
		<button id="st-l10n-save" class="primary">Übersetzungen speichern</button>
		<button id="st-l10n-csv">Änderungen als CSV herunterladen</button>
		<a id="st-l10n-gh" class="button" target="_blank" rel="noopener" href="https://github.com/mahatmaglueck/Schachtrainer/issues/new">Verbesserung vorschlagen (GitHub)</a>
		<span id="st-l10n-msg"></span>
	</p>
	<script type="application/json" id="st-l10n-over"><?php print_unescaped(str_replace('</', '<\\/', $_['l10n_overrides'])); ?></script>
</div>
