<?php
/** @var array $_ */
$ui = $_['ui'];
$on = fn ($k, $d) => (string)($ui[$k] ?? $d) !== '0';
$langs = ['' => 'Automatisch (wie die Nextcloud)', 'de' => 'Deutsch', 'en' => 'English', 'es' => 'Español', 'fr' => 'Français', 'pt' => 'Português (Brasil)', 'zh' => '中文', 'ru' => 'Русский', 'nl' => 'Nederlands', 'it' => 'Italiano', 'pl' => 'Polski', 'ja' => '日本語'];
$coaches = ['gustav' => 'Der blinde Gustav · Kreisklasse', 'erna' => 'Oma Erna · Kreisliga', 'theo' => 'Trainer Theo · Landesliga', 'fridolin' => 'Der spitzfindige Fridolin · Bundesliga', 'irina' => 'Die eiserne Irina · Großmeisterin'];
$coach = (string)($ui['coach'] ?? 'erna');
$coachOn = (string)($ui['coachOn'] ?? '1') !== '0';
$go = fn ($g) => $_['app'] . '?go=' . $g;
style('schachtrainer', ['look', 'settings']);
?>
<div id="schachtrainer-personal" class="section">
	<h2>Schachtrainer</h2>
	<p class="settings-hint">Änderungen werden sofort gespeichert. Für Benachrichtigungen bitte „Speichern“ wählen.</p>

	<h3>Training</h3>
	<p>
		<label for="stp-minutes">Zeit für den Tagesplan</label><br>
		<select id="stp-minutes" data-k="planMinutes" data-saved="<?php p($_['minutes']); ?>">
			<?php foreach ([0, 5, 10, 20] as $minutes) { ?>
				<option value="<?php p($minutes); ?>"><?php p($minutes ? $minutes . ' min' : 'Aus'); ?></option>
			<?php } ?>
		</select>
	</p>
	<p>
		<input id="stp-coachon" type="checkbox" class="checkbox" data-k="coachOn" <?php if ($coachOn) { print_unescaped('checked'); } ?>>
		<label for="stp-coachon">Trainer schaut über die Schulter</label>
	</p>
	<p>
		<label for="stp-coach">Trainer</label><br>
		<select id="stp-coach" data-k="coach">
			<?php foreach ($coaches as $k => $v) { ?>
				<option value="<?php p($k); ?>" <?php if ($coach === $k) { print_unescaped('selected'); } ?>><?php p($v); ?></option>
			<?php } ?>
		</select><br>
		<span class="settings-hint">Trainer, denen du in der Heldenreise noch nicht begegnet bist, übernehmen erst, wenn du sie freigeschaltet hast.</span>
	</p>
	<p>
		<label for="stp-zughilfe">Zughilfe am Brett</label><br>
		<select id="stp-zughilfe" data-k="zughilfe">
			<?php foreach (['auto' => 'Passt sich an', 'an' => 'Immer an', 'aus' => 'Immer aus'] as $k => $v) { ?>
				<option value="<?php p($k); ?>" <?php if ((string)($ui['zughilfe'] ?? 'auto') === $k) { print_unescaped('selected'); } ?>><?php p($v); ?></option>
			<?php } ?>
		</select><br>
		<span class="settings-hint">Punkte zeigen, wohin eine Figur ziehen kann. Je stärker du wirst, desto weniger davon. In Partien gegen Freunde sehen beide gleich viel.</span>
	</p>
	<p>
		<label for="stp-zugtiefe">Zugzahl bei Lernkarten</label><br>
		<select id="stp-zugtiefe" data-k="zugtiefe">
			<?php foreach (['an' => 'Vorher zeigen', 'zu' => 'Nicht verraten'] as $k => $v) { ?>
				<option value="<?php p($k); ?>" <?php if ((string)($ui['zugtiefe'] ?? 'an') === $k) { print_unescaped('selected'); } ?>><?php p($v); ?></option>
			<?php } ?>
		</select><br>
		<span class="settings-hint">Viele Themen werden mit der Zeit länger, von einem Zug bis zu sieben. In einer echten Partie sagt dir auch niemand, wie viele es sind.</span>
	</p>
	<p>
		<input id="stp-solve" type="checkbox" class="checkbox" data-k="solve" <?php if ($on('solve', '0')) { print_unescaped('checked'); } ?>>
		<label for="stp-solve">Lösen-Modus in der Partie-Analyse</label><br>
		<span class="settings-hint">Bei deinen Fehlern zeigt die Analyse nicht sofort den besseren Zug, sondern lässt dich ihn erst selbst suchen.</span>
	</p>

	<h3>Darstellung</h3>
	<p>
		<label for="stp-lang">Sprache</label><br>
		<select id="stp-lang" data-k="lang">
			<?php foreach ($langs as $k => $v) { ?>
				<option value="<?php p($k); ?>" <?php if ((string)($ui['lang'] ?? '') === $k) { print_unescaped('selected'); } ?>><?php p($v); ?></option>
			<?php } ?>
		</select>
	</p>
	<h4 id="stp-lookt">Brett und Figuren</h4>
	<fieldset id="stp-looks" aria-labelledby="stp-lookt">
		<?php foreach (['geschnitzt' => ['Geschnitzt', 'Holz wie in Gustavs Stube'], 'klar' => ['Klar', 'Flach und ruhig'], 'bauernhain' => ['Bauernhain', 'Leute aus der Geschichte']] as $k => [$name, $about]) { ?>
			<label class="stp-look">
				<span class="mb" data-pieces="<?php p($k); ?>" aria-hidden="true"><?php foreach (['b', 'w'] as $row => $color) { foreach (['k', 'q', 'r', 'b', 'n', 'p'] as $i => $piece) { ?><i class="<?php p(($row + $i) % 2 ? 'd' : 'l'); ?>"><b class="<?php p($color); ?> p<?php p($piece); ?>"></b></i><?php } } ?></span>
				<input type="radio" name="stp-look" data-k="pieces" value="<?php p($k); ?>" <?php if ((string)($ui['pieces'] ?? 'geschnitzt') === $k) { print_unescaped('checked'); } ?>>
				<span class="stp-name"><b><?php p($name); ?></b> <small><?php p($about); ?></small></span>
			</label>
		<?php } ?>
	</fieldset>
	<p>
		<label for="stp-fx">Effekte im Spiel</label><br>
		<select id="stp-fx" data-k="fx">
			<?php foreach (['voll' => 'Voll – Schlag-Effekte und Gegner-Szenen', 'dezent' => 'Dezent – nur kurze, ruhige Effekte', 'aus' => 'Aus'] as $k => $v) { ?>
				<option value="<?php p($k); ?>" <?php if ((string)($ui['fx'] ?? 'voll') === $k) { print_unescaped('selected'); } ?>><?php p($v); ?></option>
			<?php } ?>
		</select><br>
		<span class="settings-hint">Beim Schlagen passiert etwas auf dem Brett, je nachdem wer wen schlägt. Zu Beginn, bei Matt und bei einer Niederlage erscheint dein Gegner mit seiner Stimmung. Ist am Gerät „Bewegung reduzieren“ an, wird „Voll“ automatisch zu „Dezent“.</span>
	</p>
	<p>
		<input id="stp-motion" type="checkbox" class="checkbox" disabled>
		<label for="stp-motion">Karte auf diesem Gerät animieren</label>
	</p>
	<p>
		<input id="stp-zen" type="checkbox" class="checkbox" data-k="zen" <?php if ($on('zen', '1')) { print_unescaped('checked'); } ?>>
		<label for="stp-zen">Zen-Knopf am Brett zeigen</label><br>
		<span class="settings-hint">Wenn du den Zen-Modus aktivierst, blendet sich alles außer Brett, Zugleiste und Kommentar aus – auch die Nextcloud-Leiste.</span>
	</p>

	<h3 id="stp-tones">Töne und Stimmen</h3>
	<p>
		<input id="stp-sound" type="checkbox" class="checkbox" data-k="sound" <?php if ($on('sound', '1')) { print_unescaped('checked'); } ?>>
		<label for="stp-sound">Töne am Brett</label><br>
		<span class="settings-hint">Ziehen, Schlagen und jede Schlag-Animation haben ihren eigenen Ton. Auch bei ausgeschalteten Effekten hörst du die Züge.</span>
	</p>
	<p>
		<input id="stp-voices" type="checkbox" class="checkbox" data-k="voices" data-own="<?php p(isset($ui['voices']) ? '1' : ''); ?>" <?php if ($on('voices', $on('sound', '1') ? '1' : '0')) { print_unescaped('checked'); } ?>>
		<label for="stp-voices">Trainer und Gegner sprechen am Brett</label><br>
		<span class="settings-hint">In jeder Sprache der App. Nicht jeder Trainer hat überall schon eine Stimme.</span>
	</p>

	<h3>Reise und Geschichten</h3>
	<p>
		<input id="stp-lock" type="checkbox" class="checkbox" data-k="hjlock" <?php if ($on('hjlock', '1')) { print_unescaped('checked'); } ?>>
		<label for="stp-lock">Gegner &amp; Trainer über die Reise freischalten</label>
	</p>
	<p>
		<input id="stp-stgall" type="checkbox" class="checkbox" data-k="stgall" <?php if ($on('stgall', '0')) { print_unescaped('checked'); } ?>>
		<label for="stp-stgall">Alle Funktionen sofort anzeigen</label><br>
		<span class="settings-hint">Sonst kommen Bereiche wie Taktik, Endspiele oder Gegner-Vorbereitung Schritt für Schritt dazu – durch Partien und die Reise.</span>
	</p>
	<div id="stp-packs">
		<h4>Neue Geschichten</h4>
		<ul id="stp-packs-list"></ul>
		<p id="stp-packs-state" role="status"></p>
		<p class="settings-hint">Neue Geschichten für Gustavs Narrenkalender, ohne Update der App. Laden kann sie nur die Administration, danach haben sie alle auf dieser Nextcloud. Übertragen wird nichts über dich.</p>
	</div>
	<div id="stp-stories">
		<h4>Aufnahmen zum Vorlesen</h4>
		<span id="stp-stories-state" role="status"></span><br>
		<span class="settings-hint">Reise, Saison und Missionen in deiner Sprache. Laden kann die Aufnahmen nur die Administration, danach sind sie für alle hier da. Übertragen wird nichts über dich. Vorgelesen wird erst, wenn du in einer Geschichte auf „Vorlesen“ tippst.</span>
	</div>
	<?php if ($_['manage']) { ?><p><a id="stp-manage" href="<?php p($_['manage']); ?>">Zur Verwaltung des Schachtrainers →</a> <span class="settings-hint">Aufnahmen und Geschichten für alle laden, Engine, Auswertung und KI.</span></p><?php } ?>

	<h3>Spielkonten und Partien</h3>
	<p class="settings-hint">Damit die App deine Partien und Wertungen findet.</p>
	<p>
		Lichess<?php if ($_['lichess'] !== '') { ?>: <b><?php p($_['lichess']); ?></b><?php } ?> · <a href="<?php p($go('acc')); ?>">Spielkonten →</a>
	</p>
	<p>
		<label for="stp-cc">Chess.com-Name</label><br>
		<input id="stp-cc" type="text" data-st="account" data-k="chesscom" value="<?php p($_['chesscom']); ?>" autocomplete="off">
	</p>
	<ul class="stp-links">
		<li><a href="<?php p($go('imp')); ?>">Partien importieren →</a> <span class="settings-hint">Lichess, Chess.com oder PGN</span></li>
		<li><a href="<?php p($go('sync')); ?>">Auswertung &amp; Lichess-Abgleich →</a></li>
		<li><a href="<?php p($_['pgn']); ?>">Alle Partien als PGN herunterladen</a></li>
		<li><a href="<?php p($go('expo')); ?>">Deine Eröffnungen →</a> <span class="settings-hint">Lichess-Studie kopieren</span></li>
	</ul>

	<h3>Benachrichtigungen</h3>
	<details id="bellSettings">
		<summary>Nextcloud-Benachrichtigungen</summary>
		<div id="bellPanel"></div>
	</details>

	<h3>Was andere sehen</h3>
	<p>
		<input id="stp-pub" type="checkbox" class="checkbox" data-k="pub" <?php if ($_['pub']) { print_unescaped('checked'); } ?>>
		<label for="stp-pub">Meine Reise in der Rangliste „Die Helden der Cloud“ zeigen</label>
	</p>
	<p>
		<input id="stp-prof" type="checkbox" class="checkbox" data-k="prof" <?php if (!empty($_['prof'])) { print_unescaped('checked'); } ?>>
		<label for="stp-prof">Meine Charakterseite für andere zeigen (Elo-Verlauf, Bilanz, Errungenschaften, Spruch)</label>
	</p>

	<div id="stp-help">
		<h3>Hilfe und Fragen</h3>
		<ol>
			<li><a href="https://github.com/mahatmaglueck/Schachtrainer/wiki/H%C3%A4ufige-Fragen" target="_blank" rel="noopener">Häufige Fragen</a> <span class="settings-hint">Fang hier an. Die meisten Antworten stehen schon da.</span></li>
			<li><a href="https://github.com/mahatmaglueck/Schachtrainer/discussions/categories/q-a" target="_blank" rel="noopener">Frage stellen</a> <span class="settings-hint">Nichts gefunden? Frag uns auf GitHub. Zum Schreiben brauchst du dort ein kostenloses Konto.</span></li>
		</ol>
	</div>

	<h3>Protokoll und Zurücksetzen</h3>
	<ul class="stp-links">
		<li><a href="<?php p($go('log')); ?>">Protokoll &amp; Transparenz →</a> <span class="settings-hint">was die App mit Stockfish und der KI macht</span></li>
		<li><a href="<?php p($go('reset')); ?>" data-st="reset">Fortschritt zurücksetzen →</a> <span class="settings-hint">Reise, Elo, Erfolge, Serien und Lernfortschritt neu beginnen – gespeicherte Partien bleiben</span></li>
	</ul>

	<p id="stp-msg" class="settings-hint" role="status"></p>
</div>
<style>
#schachtrainer-personal h3{margin-top:var(--sp-5)}
#schachtrainer-personal h4{margin-block:var(--sp-5) var(--sp-2);font-weight:bold}
/* „Gespeichert“ bleibt im Bild, egal wo man gerade etwas ändert. */
#stp-msg:not(:empty){position:sticky;bottom:0;padding-block:var(--sp-2);background:var(--color-main-background)}
#schachtrainer-personal .stp-links{list-style:none;padding:0}
#stp-help ol{list-style:decimal;padding-inline-start:var(--sp-5)}
#schachtrainer-personal .stp-links li,#stp-help li{margin:var(--sp-2) 0}
#schachtrainer-personal .stp-links a,#stp-help a{text-decoration:underline}
</style>
