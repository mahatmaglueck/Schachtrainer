<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Cups;
use OCA\Schachtrainer\Service\Groups;
use OCA\Schachtrainer\Service\GroupWeak;
use OCA\Schachtrainer\Service\Live;
use OCA\Schachtrainer\Service\Pairs;
use OCA\Schachtrainer\Service\Rounds;
use OCA\Schachtrainer\Service\Sheets;
use OCA\Schachtrainer\Service\Talks;
use OCA\Schachtrainer\Service\Tasks;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Dozenten-Bereich. Wer keine Gruppe verwaltet, bekommt unter /api/groups nichts, auch wenn er die Adresse kennt. */
class GroupController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Groups $groups, private Tasks $tasks, private GroupWeak $weak, private Talks $talks, private Live $live, private Cups $cups, private Pairs $pairs, private Rounds $rounds, private Sheets $sheets) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups')]
	public function index(): JSONResponse {
		$list = $this->groups->list($this->uid());
		if (!$list) {
			return new JSONResponse(['detail' => 'Nur für Gruppenadministration'], 403);
		}
		$tasks = $this->tasks->given($this->uid(), time());
		$talks = $this->talks->shown($this->uid(), time());
		$live = array_column($this->live->running($this->uid(), time()), null, 'group');
		$rounds = array_column($this->rounds->running($this->uid(), time()), null, 'group');
		return new JSONResponse(['groups' => array_map(fn (array $g) => $g + ['tasks' => $tasks[$g['id']] ?? [], 'talks' => $talks[$g['id']] ?? [], 'live' => $live[$g['id']] ?? null, 'round' => $rounds[$g['id']] ?? null], $list)]);
	}

	/** Was den eigenen Gruppen schwerfällt. Kommt nach der Übersicht, denn das Zusammenzählen dauert bei großen Gruppen länger. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 3600)]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups/weak')]
	public function weak(): JSONResponse {
		$list = $this->weak->all($this->uid());
		return $list ? new JSONResponse(['groups' => $list]) : new JSONResponse(['detail' => 'Nur für Gruppenadministration'], 403);
	}

	/** Aufgabe geben. Ohne eigene Gruppe oder mit jemandem von außerhalb geht nichts hinaus. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/tasks')]
	public function give(string $group = '', array $to = [], string $kind = '', string $item = '', int $goal = 1, string $due = '', string $fen = '', string $moves = '', array $quiz = []): JSONResponse {
		if (!$this->groups->group($this->uid(), $group)) {
			return new JSONResponse(['detail' => 'Nur für die eigene Gruppe'], 403);
		}
		$task = Tasks::check($kind, $item, $goal, $due, $fen, $moves, time(), $quiz);
		$id = $task ? $this->tasks->give($this->uid(), $group, array_map('strval', array_filter($to, 'is_scalar')), $task, time()) : null;
		return $id ? new JSONResponse(['id' => $id]) : new JSONResponse(['detail' => 'Ungültige Aufgabe'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/groups/tasks/{id}', requirements: ['id' => '\d{1,18}'])]
	public function take(int $id): JSONResponse {
		return $this->tasks->take($this->uid(), $id) ? new JSONResponse(['ok' => true]) : new JSONResponse(['detail' => 'Aufgabe nicht gefunden'], 404);
	}

	/** Anmerkung zu einem Zug einer gezeigten Partie, ply 0 meint die ganze Partie. Leerer Text löscht sie. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 600, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/talks/{id}', requirements: ['id' => '\d{1,18}'])]
	public function note(int $id, int $ply = -1, string $text = ''): JSONResponse {
		$notes = $this->talks->note($this->uid(), $id, $ply, $text, time());
		return $notes === null ? new JSONResponse(['detail' => 'Partie nicht gefunden'], 404) : new JSONResponse(['notes' => $notes]);
	}

	/** Die Partien, die man gerade zeigt, mit allen Anmerkungen. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/talks')]
	public function talks(): JSONResponse {
		return new JSONResponse(['talks' => $this->talks->mine($this->uid())]);
	}

	/** Eine eigene Partie zeigen. Ohne diesen Schritt sieht ein Dozent keine. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/talks')]
	public function show(int $id = 0, string $to = '', array $game = []): JSONResponse {
		$talk = $this->talks->show($this->uid(), $id, $to, $game, time());
		return $talk ? new JSONResponse($talk) : new JSONResponse(['detail' => 'Das geht nur mit einer eigenen Partie und dem eigenen Dozenten'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/talks/{id}/seen', requirements: ['id' => '\d{1,18}'])]
	public function seen(int $id): JSONResponse {
		$this->talks->seen($this->uid(), $id, time());
		return new JSONResponse(['ok' => true]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/talks/{id}', requirements: ['id' => '\d{1,18}'])]
	public function hide(int $id): JSONResponse {
		return $this->talks->hide($this->uid(), $id) ? new JSONResponse(['ok' => true]) : new JSONResponse(['detail' => 'Partie nicht gefunden'], 404);
	}

	/** Die eigenen offenen Aufgaben, ungelesenen Anmerkungen und Analysen, Turniere, Übungen zu zweit, die laufende Klassenrunde und was gerade gemeinsam gelöst wird, für „Heute“, und wer einen im Dozenten-Bereich sieht, für „Was sieht mein Dozent?“. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/tasks')]
	public function mine(): JSONResponse {
		return new JSONResponse(['tasks' => $this->tasks->mine($this->uid(), time()), 'teachers' => $this->groups->over($this->uid()), 'live' => $this->live->mine($this->uid(), time()), 'rounds' => $this->rounds->mine($this->uid(), time()),
			'talks' => array_values(array_filter($this->talks->mine($this->uid()), fn (array $t) => $t['new'])), 'sheets' => array_values(array_filter($this->sheets->mine($this->uid()), fn (array $x) => $x['new'])), 'cups' => $this->cups->mine($this->uid(), time()), 'pairs' => $this->pairs->mine($this->uid())]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 600, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/tasks/{id}', requirements: ['id' => '\d{1,18}'])]
	public function progress(int $id, int $n = 0, array $answers = []): JSONResponse {
		return $this->tasks->progress($this->uid(), $id, $n, time(), $answers) ? new JSONResponse(['ok' => true]) : new JSONResponse(['detail' => 'Aufgabe nicht gefunden'], 404);
	}
}
