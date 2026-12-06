<?php
/** @var array $_ */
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
		<p><strong>✓ Die Schachtrainer Engine ist auf dieser Nextcloud installiert und wird automatisch genutzt.</strong>
		Eine Adresse brauchst du nur, um stattdessen eine Engine auf einem anderen Server zu verwenden.</p>
	<?php } ?>
	<p>
		<label for="st-engine-url">Adresse der Engine</label><br>
		<input id="st-engine-url" type="url" style="width:28em" placeholder="https://cloud.example.org/index.php/apps/app_api/proxy/schachtrainer_engine"
			value="<?php p($_['engine_url']); ?>">
	</p>
	<p>
		<label for="st-engine-key">Zugangsschlüssel</label><br>
		<input id="st-engine-key" type="password" style="width:28em" autocomplete="off"
			placeholder="<?php p($_['has_key'] ? '•••••••• (gespeichert – leer lassen, um ihn zu behalten)' : 'ste_…'); ?>">
	</p>

	<h3>KI-Trainer</h3>
	<p class="settings-hint">Der Chat mit dem Trainer nutzt die KI dieser Nextcloud (z. B. Nextcloud Assistant mit einem KI-Anbieter).</p>
	<p>
		<input id="st-ai" type="checkbox" class="checkbox" <?php if ($_['ai'] === 'on') { print_unescaped('checked'); } ?>>
		<label for="st-ai">KI-Trainer anbieten</label>
	</p>
	<p>
		<label for="st-ai-limit">Anfragen pro Person und Tag</label>
		<input id="st-ai-limit" type="number" min="0" max="10000" style="width:6em" value="<?php p($_['ai_daily_limit']); ?>">
	</p>

	<p>
		<button id="st-save" class="primary">Speichern und Engine prüfen</button>
		<span id="st-msg"></span>
	</p>
</div>
