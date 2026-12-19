<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\File;
use OCP\Files\FileInfo;
use OCP\IImage;
use OCP\Image;
use OCP\Preview\IProviderV2;

final class PgnPreview implements IProviderV2 {
	public const MIME = '~^(?:application/(?:x-chess-pgn|vnd\.chess-pgn|octet-stream|x-pgn)|text/(?:plain|x-pgn|x-chess-pgn))$~i';
	public function getMimeType(): string {
		return self::MIME;
	}

	public function isAvailable(FileInfo $file): bool {
		return str_ends_with(strtolower($file->getName()), '.pgn') && $file->getSize()>0
			&& $file->getSize()<=2097152 && function_exists('imagecreatetruecolor');
	}

	public function getThumbnail(File $file, int $maxX, int $maxY): ?IImage {
		if (!$this->isAvailable($file)) return null;
		$position=PgnPosition::read($file->getContent());
		if (!$position) return null;
		$image=imagecreatetruecolor(512,512);
		$light=0xefe6d6;
		$dark=0xb59a78;
		for ($sq=0;$sq<64;$sq++) {
			$x=($sq%8)*64;
			$y=(7-intdiv($sq,8))*64;
			$col=in_array($sq,$position['last'],true)?0xe4bd63:(($x+$y)%128?$dark:$light);
			imagefilledrectangle($image,$x,$y,$x+63,$y+63,$col);
			if (isset($position['board'][$sq])) {
				$this->piece($image,$x+32,$y+32,$position['board'][$sq]);
			}
		}
		if ($position['count']>1) {
			$badge=(string)$position['count'];
			imagefilledrectangle($image,494-9*strlen($badge),480,511,511,0x231e19);
			imagestring($image,5,502-9*strlen($badge),488,$badge,0xffffff);
		}
		ob_start();
		imagepng($image);
		$data=ob_get_clean();
		$out=new Image();
		if (!$out->loadFromData($data)) return null;
		$out->resize(max(1,min(512,$maxX,$maxY)));
		return $out;
	}

	/** Silhouetten ohne Abhängigkeit von installierten Schachfonts. */
	private function piece(\GdImage $im,int $x,int $y,string $p): void {
		$ink=0x211e1a;
		$fill=ctype_upper($p)?0xfffcf4:$ink;
		$shape=match(strtoupper($p)){
			'K'=>[-16,11,-11,0,-18,-10,-14,-15,-3,-12,-3,-17,-8,-17,-8,-22,-3,-22,-3,-26,3,-26,3,-22,8,-22,8,-17,3,-17,3,-12,14,-15,18,-10,11,0,16,11],
			'Q'=>[-14,12,-22,-20,-9,-8,0,-24,9,-8,22,-20,14,12],
			'R'=>[-15,12,-11,-7,-17,-11,-17,-22,-10,-22,-10,-16,-4,-16,-4,-22,4,-22,4,-16,10,-16,10,-22,17,-22,17,-11,11,-7,15,12],
			'B'=>[-13,12,-6,4,-12,-6,-10,-13,0,-24,6,-17,-1,-5,9,-13,12,-6,6,4,13,12],
			'N'=>[-15,12,0,-5,-12,0,-20,-5,-9,-18,-10,-24,0,-19,8,-18,15,-9,18,12],
			default=>[-12,12,-6,4,-4,-5,4,-5,6,4,12,12],
		};
		foreach ($shape as $i=>$v) $shape[$i]+=($i%2?$y:$x);
		imagefilledpolygon($im,$shape,$fill);
		imagesetthickness($im,3);
		imagepolygon($im,$shape,$ink);
		if (strtoupper($p)==='P') {
			imagefilledellipse($im,$x,$y-10,23,23,$ink);
			imagefilledellipse($im,$x,$y-10,17,17,$fill);
		}
		if (strtoupper($p)==='N') imagefilledellipse($im,$x-6,$y-12,4,4,$fill===$ink?0xffffff:$ink);
		imagefilledrectangle($im,$x-19,$y+11,$x+19,$y+21,$ink);
		imagefilledrectangle($im,$x-16,$y+14,$x+16,$y+18,$fill);
	}
}
