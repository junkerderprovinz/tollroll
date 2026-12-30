<?php
/* The service and what the kit brings into it: name, version and repository
   of each part, for the Components card. The service comes first, the rest by
   name, with ParleyPort last so it stays next to GlimStone. A service that
   does not answer lists nothing, and the card shows GlimStone alone. */
return function ($sock = '/var/run/tollroll.sock') {
  $ch = curl_init();
  curl_setopt_array($ch, [
    CURLOPT_UNIX_SOCKET_PATH => $sock,
    CURLOPT_URL              => 'http://tollroll/api/components',
    CURLOPT_RETURNTRANSFER   => true,
    CURLOPT_CONNECTTIMEOUT   => 1,
    CURLOPT_TIMEOUT          => 2,
  ]);
  $resp = curl_exec($ch);
  $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  $data = $code === 200 ? json_decode((string)$resp, true) : null;
  $parts = array();
  foreach (isset($data['components']) && is_array($data['components']) ? $data['components'] : array() as $c) {
    if (!isset($c['name'], $c['version'], $c['repoUrl'])) continue;
    $parts[] = array('name' => $c['name'], 'version' => $c['version'], 'repoUrl' => $c['repoUrl']);
  }
  $rank = function ($n) { return $n === 'Engine' ? 0 : ($n === 'ParleyPort' ? 2 : 1); };
  usort($parts, function ($a, $b) use ($rank) {
    return ($rank($a['name']) - $rank($b['name'])) ?: strcasecmp($a['name'], $b['name']);
  });
  return $parts;
};
