// Node-RED: flows read from the Node-RED admin API count as users of entities and devices.
Object.assign(TEXT.de, {
  openInNodeRed: "In Node-RED öffnen", noderedUnreachable: "Node-RED nicht lesbar",
  noderedCached: "Verwendet werden die Flows vom {date}.", noderedMissing: "Was Node-RED nutzt, fehlt in diesem Scan; Entitäten und Geräte können deshalb als unbenutzt erscheinen.",
  nodered_node_missing: "Node-RED-Knoten gelöscht", cause_nodered_node_missing: "Node-RED hat diese Entität für einen Knoten angelegt, den es in keinem Flow mehr gibt. Sie ist zurückgeblieben.",
  nodered_cannot_connect: "Node-RED ist nicht erreichbar.", nodered_invalid_auth: "Node-RED hat die Anmeldung abgelehnt.", nodered_invalid_response: "Die Adresse antwortet nicht mit Node-RED-Flows.",
});
Object.assign(TEXT.en, {
  openInNodeRed: "Open in Node-RED", noderedUnreachable: "Node-RED not readable",
  noderedCached: "Using the flows read on {date}.", noderedMissing: "What Node-RED uses is missing from this scan, so entities and devices may look unused.",
  nodered_node_missing: "Node-RED node deleted", cause_nodered_node_missing: "Node-RED created this entity for a node that no longer exists in any flow. It was left behind.",
  nodered_cannot_connect: "Node-RED cannot be reached.", nodered_invalid_auth: "Node-RED rejected the login.", nodered_invalid_response: "The address does not answer with Node-RED flows.",
});
Object.assign(TEXT.de, {
  setTabNodeRed: "Node-RED", setHintNodeRed: "Verbindung, damit in Flows Genutztes als verwendet gilt",
  nrNotSet: "Nicht verbunden", nrConnected: "Verbunden", nrErrorPill: "Fehler", nrCachedPill: "Alte Flows",
  nrIntro: "Housekeeper liest deine Flows (nur lesend) und zählt Entitäten und Geräte, die dort genutzt werden, als verwendet. So schlägt das Aufräumen nicht vor, sie zu deaktivieren.",
  nrState: "Status", nrRead: "Zuletzt gelesen", nrFlows: "Flows",
  nrHowTitle: "So findest du die Angaben",
  nrStepStandalone: "Eigenständiges Node-RED oder Docker: die Adresse, unter der du den Editor öffnest, ohne das angehängte #flow/…. Verlangt der Editor eine Anmeldung, trage diesen Benutzer ein; Lesezugriff genügt.",
  nrStepAddon: "Node-RED-Add-on von Home Assistant: im Add-on unter Konfiguration → Netzwerk dem Port 1880/tcp eine Portnummer geben, dann http://HA-ADRESSE:PORT eintragen und einen Home-Assistant-Benutzer verwenden.",
  nrStepSave: "Speichern prüft die Verbindung zuerst. Danach lädt Housekeeper neu und scannt mit deinen Flows.",
  nrUrl: "Adresse", nrUrlHint: "Mit http:// oder https://. Ist in settings.js httpAdminRoot gesetzt, diesen Pfad anhängen.",
  nrUser: "Benutzername", nrUserHint: "Nur wenn der Editor eine Anmeldung verlangt.",
  nrPassword: "Passwort", nrPasswordHint: "Leer lassen behält das gespeicherte Passwort.",
  nrToken: "Zugriffstoken", nrTokenHint: "Statt Benutzername und Passwort, falls du ein Admin-Token hast. Leer lassen behält es.",
  nrKept: "gespeichert", nrSave: "Prüfen und speichern", nrDisconnect: "Trennen",
  nrTesting: "Verbindung wird geprüft …", nrDisconnecting: "Wird getrennt …", nrSaved: "Verbunden: {n} Flows gefunden. Housekeeper lädt neu und scannt.", nrDisconnected: "Getrennt. Housekeeper lädt neu.",
  nodered_invalid_url: "Die Adresse muss mit http:// oder https:// beginnen.",
});
Object.assign(TEXT.en, {
  setTabNodeRed: "Node-RED", setHintNodeRed: "Connection, so what flows use counts as used",
  nrNotSet: "Not connected", nrConnected: "Connected", nrErrorPill: "Error", nrCachedPill: "Old flows",
  nrIntro: "Housekeeper reads your flows (read-only) and counts the entities and devices used there as used, so cleanup does not suggest disabling them.",
  nrState: "Status", nrRead: "Last read", nrFlows: "Flows",
  nrHowTitle: "Where to find these values",
  nrStepStandalone: "Standalone or Docker Node-RED: the address you open the editor at, without the trailing #flow/…. If the editor asks for a login, enter that user; read access is enough.",
  nrStepAddon: "Home Assistant Node-RED add-on: in the add-on under Configuration → Network, give port 1880/tcp a port number, then enter http://HA-ADDRESS:PORT and use a Home Assistant user.",
  nrStepSave: "Saving tests the connection first. Housekeeper then reloads and scans with your flows.",
  nrUrl: "Address", nrUrlHint: "With http:// or https://. If you set httpAdminRoot in settings.js, add that path.",
  nrUser: "Username", nrUserHint: "Only if the editor asks for a login.",
  nrPassword: "Password", nrPasswordHint: "Leave empty to keep the saved password.",
  nrToken: "Access token", nrTokenHint: "Instead of username and password, if you have an admin token. Leave empty to keep it.",
  nrKept: "saved", nrSave: "Test and save", nrDisconnect: "Disconnect",
  nrTesting: "Testing the connection …", nrDisconnecting: "Disconnecting …", nrSaved: "Connected: {n} flows found. Housekeeper reloads and scans.", nrDisconnected: "Disconnected. Housekeeper reloads.",
  nodered_invalid_url: "The address must start with http:// or https://.",
});
Object.assign(TEXT.de, {
  nodered_flow: "Node-RED-Flow", source_nodered: "Node-RED-Flow, dort von Hand anpassen",
  store_nodered: "Node-RED-Flows", storeText_nodered: "Die zuletzt gelesenen Flows, für einen Scan, der Node-RED nicht erreicht.",
  fixWay_edit_nodered: "In Node-RED ändern", fixWayHint_edit_nodered: "Housekeeper liest deine Flows nur und ändert sie nie.",
  nrFix1: "Öffne den Flow „{name}“ und den Knoten an dieser Stelle: {place}.", nrFix2: "Wähle dort statt {target} das richtige Ziel und klicke auf „Deploy“.",
  fcBroken_nodered_flow: "Dieser Node-RED-Flow verwendet {target}. Das gibt es nicht mehr.",
  fixAllKind_nodered_flow: "{n} Node-RED-Flow-Stellen", fixAllKind_nodered_flow1: "1 Node-RED-Flow-Stelle", causeN_nodered_flow: "{n} Node-RED-Flows", causeN_nodered_flow1: "1 Node-RED-Flow", causeUses_nodered_flow: "{n} Node-RED-Flows betroffen", causeUses_nodered_flow1: "1 Node-RED-Flow betroffen",
  plain_entity_nodered_node_missing_is: "Node-RED hat diese Entität angelegt, aber ihren Knoten gibt es nicht mehr.", plain_entity_nodered_node_missing_may: "Meist wurde der Knoten im Flow gelöscht. Wird er nicht mehr gebraucht, kann die Entität weg.",
  plvLimitsNr: "Templates in YAML-Dateien und externe Programme sieht Housekeeper nicht. Prüfe sie selbst.",
  rmU_intNr: "Templates in YAML-Dateien und externe Programme sieht Housekeeper nicht. Auch eine eigene Oberfläche der Integration zählt nicht als Verwendung.",
});
Object.assign(TEXT.en, {
  nodered_flow: "Node-RED flow", source_nodered: "Node-RED flow, adjust it there by hand",
  store_nodered: "Node-RED flows", storeText_nodered: "The flows read last, for a scan that cannot reach Node-RED.",
  fixWay_edit_nodered: "Change it in Node-RED", fixWayHint_edit_nodered: "Housekeeper only reads your flows and never changes them.",
  nrFix1: "Open the flow “{name}” and the node at this place: {place}.", nrFix2: "Pick the right target there instead of {target} and click “Deploy”.",
  fcBroken_nodered_flow: "This Node-RED flow uses {target}. That no longer exists.",
  fixAllKind_nodered_flow: "{n} Node-RED flow places", fixAllKind_nodered_flow1: "1 Node-RED flow place", causeN_nodered_flow: "{n} Node-RED flows", causeN_nodered_flow1: "1 Node-RED flow", causeUses_nodered_flow: "{n} Node-RED flows affected", causeUses_nodered_flow1: "1 Node-RED flow affected",
  plain_entity_nodered_node_missing_is: "Node-RED created this entity, but its node no longer exists.", plain_entity_nodered_node_missing_may: "Usually the node was deleted from the flow. If it is no longer needed, the entity can go.",
  plvLimitsNr: "Housekeeper does not see templates in YAML files and external programs. Check them yourself.",
  rmU_intNr: "Housekeeper does not see templates in YAML files and external programs. An interface of the integration itself does not count as usage either.",
});
