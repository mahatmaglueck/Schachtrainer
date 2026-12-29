<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Groups;
use OCA\Schachtrainer\Service\GroupWeak;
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
	public function __construct(IRequest $request, private IUserSession $session, private Groups $groups, private Tasks $tasks, private GroupWeak $weak) {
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
		return new JSONResponse(['groups' => array_map(fn (array $g) => $g + ['tasks' => $tasks[$g['id']] ?? []], $list)]);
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

	/** Die eigenen offenen Aufgaben, für „Heute“, und wer einen im Dozenten-Bereich sieht, für „Was sieht mein Dozent?“. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/tasks')]
	public function mine(): JSONResponse {
		return new JSONResponse(['tasks' => $this->tasks->mine($this->uid(), time()), 'teachers' => $this->groups->over($this->uid())]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 600, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/tasks/{id}', requirements: ['id' => '\d{1,18}'])]
	public function progress(int $id, int $n = 0, array $answers = []): JSONResponse {
		return $this->tasks->progress($this->uid(), $id, $n, time(), $answers) ? new JSONResponse(['ok' => true]) : new JSONResponse(['detail' => 'Aufgabe nicht gefunden'], 404);
	}
}
