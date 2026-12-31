// NutriPath desktop launcher.
//
// The compiled executable serves the app only on 127.0.0.1 and stores every
// runtime file beside itself:
//
//	NutriPath.exe
//	app/index.html
//	dati/nutripath-dati.json
//	backup/
//	log/nutripath.log
//
// No client data is sent to a remote server. The browser is only the UI.
package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"regexp"
	"runtime"
	"sort"
	"strconv"
	"strings"
	"syscall"
	"time"
)

const (
	appVersion             = "0.2.26-prova"
	dataFormat             = "nutripath-data"
	supportedSchemaVersion = 2
)

var collections = []string{
	"clients", "foods", "plans", "mealTemplates", "groups", "appointments",
	"apptTypes", "phases", "modules", "responses", "measurements", "photos",
	"library", "invoices",
}

var backupNamePattern = regexp.MustCompile(`^nutripath-dati-\d{8}-\d{6}(?:-\d+)?\.json$`)

type envelope struct {
	Format        string          `json:"format"`
	Version       int             `json:"version"`
	SchemaVersion int             `json:"schemaVersion,omitempty"`
	SavedAt       *string         `json:"savedAt"`
	BaseRevision  *string         `json:"baseRevision,omitempty"`
	Revision      string          `json:"revision,omitempty"`
	Path          string          `json:"path,omitempty"`
	State         json.RawMessage `json:"state"`
	Auth          json.RawMessage `json:"auth"`
}

type app struct {
	installDir     string
	appDir         string
	dataDir        string
	backupDir      string
	logDir         string
	dataFile       string
	logFile        string
	backupInterval time.Duration
	backupsToKeep  int
	maxBodyBytes   int64
	port           int
}

func main() {
	port := flag.Int("port", envInt("NUTRIPATH_PORT", 8765), "porta locale")
	home := flag.String("home", os.Getenv("NUTRIPATH_HOME"), "directory di installazione")
	noBrowser := flag.Bool("no-browser", os.Getenv("NUTRIPATH_NO_BROWSER") == "1", "non aprire il browser")
	flag.Parse()

	installDir, err := resolveInstallDir(*home)
	if err != nil {
		fatal(err)
	}
	a := &app{
		installDir:     installDir,
		appDir:         filepath.Join(installDir, "app"),
		dataDir:        filepath.Join(installDir, "dati"),
		backupDir:      filepath.Join(installDir, "backup"),
		logDir:         filepath.Join(installDir, "log"),
		backupInterval: time.Duration(envInt("NUTRIPATH_BACKUP_INTERVAL_SECONDS", 3600)) * time.Second,
		backupsToKeep:  envInt("NUTRIPATH_BACKUPS_TO_KEEP", 30),
		maxBodyBytes:   int64(envInt("NUTRIPATH_MAX_BODY_MB", 64)) * 1024 * 1024,
	}
	a.dataFile = filepath.Join(a.dataDir, "nutripath-dati.json")
	a.logFile = filepath.Join(a.logDir, "nutripath.log")

	for _, dir := range []string{a.appDir, a.dataDir, a.backupDir, a.logDir} {
		if err := os.MkdirAll(dir, 0o700); err != nil {
			fatal(fmt.Errorf("creazione cartella %s: %w", dir, err))
		}
	}

	server, listener, err := a.listen(*port)
	if err != nil {
		// Se NutriPath è già avviata, apri quella istanza invece di crearne una seconda.
		if existing := existingNutriPathURL(*port,a.installDir); existing != "" {
			fmt.Printf("NutriPath è già in esecuzione: %s\n", existing)
			if !*noBrowser {
				a.openBrowser(existing)
			}
			return
		}
		fatal(err)
	}

	a.port = listener.Addr().(*net.TCPAddr).Port
	url := fmt.Sprintf("http://127.0.0.1:%d/", a.port)
	a.logf("NutriPath %s avviata su %s; installazione: %s", appVersion, url, a.installDir)
	fmt.Printf("NutriPath è in esecuzione: %s\n", url)
	fmt.Printf("Dati locali: %s\n", a.dataFile)
	fmt.Println("Lascia questa finestra aperta mentre lavori; Ctrl+C per chiudere.")
	if !*noBrowser {
		a.openBrowser(url)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		a.logf("Chiusura NutriPath richiesta.")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		_ = server.Shutdown(shutdownCtx)
	}()

	if err := server.Serve(listener); err != nil && !errors.Is(err, http.ErrServerClosed) {
		fatal(err)
	}
}

func fatal(err error) {
	fmt.Fprintln(os.Stderr, "NutriPath:", err)
	os.Exit(1)
}

func envInt(name string, fallback int) int {
	value, err := strconv.Atoi(os.Getenv(name))
	if err != nil {
		return fallback
	}
	return value
}

func resolveInstallDir(home string) (string, error) {
	if home != "" {
		return filepath.Abs(home)
	}
	executable, err := os.Executable()
	if err != nil {
		return "", err
	}
	// Con `go run` l'eseguibile è temporaneo: usa la directory corrente,
	// che è la radice del progetto durante lo sviluppo.
	if strings.Contains(executable, "go-build") {
		return os.Getwd()
	}
	return filepath.Dir(executable), nil
}

func (a *app) listen(firstPort int) (*http.Server, net.Listener, error) {
	var lastErr error
	for port := firstPort; port < firstPort+10; port++ {
		a.port = port
		server := &http.Server{
			Handler:           http.HandlerFunc(a.handle),
			ReadHeaderTimeout: 5 * time.Second,
		}
		listener, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", port))
		if err == nil {
			return server, listener, nil
		}
		lastErr = err
		if existingNutriPathURL(port,a.installDir) != "" {
			return nil, nil, err
		}
		a.logf("Porta %d occupata da un altro programma; provo la successiva.", port)
	}
	return nil, nil, fmt.Errorf("nessuna porta libera tra %d e %d: %w", firstPort, firstPort+9, lastErr)
}

func existingNutriPathURL(port int, installDir string) string {
	client := &http.Client{Timeout: 700 * time.Millisecond}
	url := fmt.Sprintf("http://127.0.0.1:%d", port)
	response, err := client.Get(url + "/api/health")
	if err != nil {
		return ""
	}
	defer response.Body.Close()
	var payload struct {
		App        string `json:"app"`
		Version    string `json:"version"`
		InstallDir string `json:"installDir"`
	}
	if response.StatusCode != http.StatusOK || json.NewDecoder(response.Body).Decode(&payload) != nil || payload.App != "NutriPath" || payload.Version != appVersion || !samePath(payload.InstallDir,installDir) {
		return ""
	}
	return url + "/"
}

func samePath(a,b string) bool {
	if a==""||b=="" { return false }
	aa,err1:=filepath.Abs(a);bb,err2:=filepath.Abs(b)
	if err1!=nil||err2!=nil { return false }
	return strings.EqualFold(filepath.Clean(aa),filepath.Clean(bb))
}
func (a *app) logf(format string, args ...any) {
	line := time.Now().UTC().Format(time.RFC3339) + " " + fmt.Sprintf(format, args...) + "\n"
	file, err := os.OpenFile(a.logFile, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o600)
	if err != nil {
		return
	}
	defer file.Close()
	_, _ = file.WriteString(line)
}

func (a *app) handle(w http.ResponseWriter, r *http.Request) {
	if !a.requestIsLocal(r) {
		a.sendJSON(w, http.StatusForbidden, map[string]any{"ok": false, "error": "Origine non consentita."})
		return
	}

	switch {
	case r.URL.Path == "/api/health" && r.Method == http.MethodGet:
		a.sendJSON(w, http.StatusOK, map[string]any{
			"ok": true, "app": "NutriPath", "version": appVersion,
			"dataPath": "dati/nutripath-dati.json", "installDir": a.installDir,
		})
	case r.URL.Path == "/api/data":
		if r.Header.Get("X-NutriPath-Bridge") != "1" {
			a.sendJSON(w, http.StatusForbidden, map[string]any{"ok": false, "error": "Bridge locale richiesto."})
			return
		}
		switch r.Method {
		case http.MethodGet:
			a.handleGetData(w)
		case http.MethodPost:
			a.handlePostData(w, r)
		default:
			a.sendJSON(w, http.StatusMethodNotAllowed, map[string]any{"ok": false, "error": "Metodo non consentito."})
		}
	case r.Method == http.MethodGet:
		a.serveStatic(w, r.URL.Path)
	default:
		a.sendJSON(w, http.StatusMethodNotAllowed, map[string]any{"ok": false, "error": "Metodo non consentito."})
	}
}

func (a *app) requestIsLocal(r *http.Request) bool {
	allowedHosts := map[string]bool{
		fmt.Sprintf("127.0.0.1:%d", a.port): true,
		fmt.Sprintf("localhost:%d", a.port): true,
		fmt.Sprintf("[::1]:%d", a.port):     true,
	}
	if !allowedHosts[strings.ToLower(r.Host)] {
		return false
	}
	origin := r.Header.Get("Origin")
	return origin == "" ||
		origin == fmt.Sprintf("http://127.0.0.1:%d", a.port) ||
		origin == fmt.Sprintf("http://localhost:%d", a.port) ||
		origin == fmt.Sprintf("http://[::1]:%d", a.port)
}

func (a *app) sendJSON(w http.ResponseWriter, status int, payload any) {
	body, err := json.Marshal(payload)
	if err != nil {
		http.Error(w, "Errore interno", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-NutriPath-Bridge", "1")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.WriteHeader(status)
	_, _ = w.Write(body)
}

func validateEnvelope(payload envelope) error {
	if payload.Format != dataFormat {
		return errors.New("formato dati non riconosciuto")
	}
	if payload.Version != 1 && payload.Version != 2 {
		return fmt.Errorf("versione contenitore non supportata: %d", payload.Version)
	}
	if len(payload.State) > 0 && string(payload.State) != "null" {
		var state map[string]json.RawMessage
		if err := json.Unmarshal(payload.State, &state); err != nil {
			return errors.New("lo stato applicativo non è un oggetto")
		}
		schemaVersion := 1
		if raw, ok := state["schemaVersion"]; ok {
			_ = json.Unmarshal(raw, &schemaVersion)
		}
		if schemaVersion > supportedSchemaVersion {
			return fmt.Errorf("schema dati %d più recente di quello supportato (%d): aggiorna NutriPath", schemaVersion, supportedSchemaVersion)
		}
		for _, collection := range collections {
			raw, ok := state[collection]
			if !ok || string(raw) == "null" {
				continue
			}
			var values []json.RawMessage
			if err := json.Unmarshal(raw, &values); err != nil {
				return fmt.Errorf("la raccolta %s deve essere un array", collection)
			}
		}
	}
	return nil
}

func revisionOf(bytes []byte) string {
	sum := sha256.Sum256(bytes)
	return hex.EncodeToString(sum[:])
}

func (a *app) readCurrentFile() ([]byte, string, error) {
	bytes, err := os.ReadFile(a.dataFile)
	if errors.Is(err, os.ErrNotExist) {
		return nil, "none", nil
	}
	if err != nil {
		return nil, "", err
	}
	return bytes, revisionOf(bytes), nil
}

func (a *app) loadEnvelope() (envelope, string, error) {
	bytes, revision, err := a.readCurrentFile()
	if err != nil {
		return envelope{}, "", err
	}
	if bytes == nil {
		return envelope{
			Format: dataFormat, Version: 2, SchemaVersion: supportedSchemaVersion,
			State: json.RawMessage("null"), Auth: json.RawMessage("null"),
		}, revision, nil
	}

	var payload envelope
	if err := json.Unmarshal(bytes, &payload); err == nil {
		if err = validateEnvelope(payload); err == nil {
			return payload, revision, nil
		}
	} else {
		a.logf("File dati non valido: %v", err)
	}

	quarantine := filepath.Join(a.logDir, "nutripath-dati-corrotto-"+timestampForFilename()+".json")
	_ = copyFile(a.dataFile, quarantine)
	restored, restoredRevision, restoreErr := a.restoreLatestValidBackup()
	if restoreErr != nil {
		return envelope{}, "", restoreErr
	}
	return restored, restoredRevision, nil
}

func (a *app) handleGetData(w http.ResponseWriter) {
	payload, revision, err := a.loadEnvelope()
	if err != nil {
		a.logf("Lettura dati non riuscita: %v", err)
		a.sendJSON(w, http.StatusInternalServerError, map[string]any{
			"ok": false, "error": "Dati locali non leggibili. Controlla log/nutripath.log.",
		})
		return
	}
	payload.Revision = revision
	payload.Path = "dati/nutripath-dati.json"
	payload.BaseRevision = nil
	a.sendJSON(w, http.StatusOK, payload)
}

func (a *app) handlePostData(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, a.maxBodyBytes))
	if err != nil {
		a.sendJSON(w, http.StatusRequestEntityTooLarge, map[string]any{"ok": false, "error": "Richiesta troppo grande."})
		return
	}
	var payload envelope
	if err := json.Unmarshal(body, &payload); err != nil {
		a.sendJSON(w, http.StatusBadRequest, map[string]any{"ok": false, "error": "JSON non valido."})
		return
	}
	if err := validateEnvelope(payload); err != nil {
		a.sendJSON(w, http.StatusUnprocessableEntity, map[string]any{"ok": false, "error": err.Error()})
		return
	}

	_, currentRevision, err := a.readCurrentFile()
	if err != nil {
		a.internalError(w, err)
		return
	}
	if payload.BaseRevision != nil && *payload.BaseRevision != currentRevision {
		a.sendJSON(w, http.StatusConflict, map[string]any{
			"ok": false, "error": "I dati sono stati modificati in un'altra finestra.",
			"revision": currentRevision,
		})
		return
	}

	savedAt := time.Now().UTC().Format(time.RFC3339)
	schemaVersion := payload.SchemaVersion
	if schemaVersion == 0 {
		schemaVersion = stateSchemaVersion(payload.State)
	}
	stored := envelope{
		Format: dataFormat, Version: 2, SchemaVersion: schemaVersion,
		SavedAt: &savedAt, State: nullIfEmpty(payload.State), Auth: nullIfEmpty(payload.Auth),
	}
	bytes, err := json.MarshalIndent(stored, "", "  ")
	if err != nil {
		a.internalError(w, err)
		return
	}
	bytes = append(bytes, '\n')

	if err := a.maybeBackupCurrentFile(); err != nil {
		a.internalError(w, err)
		return
	}
	if err := a.atomicWrite(bytes); err != nil {
		a.internalError(w, err)
		return
	}
	a.logf("Dati salvati in dati/nutripath-dati.json (%d byte)", len(bytes))
	a.sendJSON(w, http.StatusOK, map[string]any{
		"ok": true, "revision": revisionOf(bytes), "savedAt": savedAt,
		"path": "dati/nutripath-dati.json",
	})
}

func stateSchemaVersion(raw json.RawMessage) int {
	var state struct {
		SchemaVersion int `json:"schemaVersion"`
	}
	if json.Unmarshal(raw, &state) == nil && state.SchemaVersion > 0 {
		return state.SchemaVersion
	}
	return 1
}

func nullIfEmpty(raw json.RawMessage) json.RawMessage {
	if len(raw) == 0 {
		return json.RawMessage("null")
	}
	return raw
}

func (a *app) internalError(w http.ResponseWriter, err error) {
	a.logf("Errore interno: %v", err)
	a.sendJSON(w, http.StatusInternalServerError, map[string]any{
		"ok": false, "error": "Errore interno di NutriPath. Controlla log/nutripath.log.",
	})
}

func timestampForFilename() string {
	return time.Now().Format("20060102-150405")
}

func (a *app) listBackups() ([]string, error) {
	entries, err := os.ReadDir(a.backupDir)
	if err != nil {
		return nil, err
	}
	var backups []string
	for _, entry := range entries {
		if !entry.IsDir() && backupNamePattern.MatchString(entry.Name()) {
			backups = append(backups, entry.Name())
		}
	}
	sort.Strings(backups)
	return backups, nil
}

func (a *app) maybeBackupCurrentFile() error {
	if _, err := os.Stat(a.dataFile); errors.Is(err, os.ErrNotExist) {
		return nil
	} else if err != nil {
		return err
	}
	backups, err := a.listBackups()
	if err != nil {
		return err
	}
	if len(backups) > 0 && a.backupInterval > 0 {
		info, err := os.Stat(filepath.Join(a.backupDir, backups[len(backups)-1]))
		if err == nil && time.Since(info.ModTime()) < a.backupInterval {
			return nil
		}
	}

	base := "nutripath-dati-" + timestampForFilename()
	filename := base + ".json"
	for suffix := 2; fileExists(filepath.Join(a.backupDir, filename)); suffix++ {
		filename = fmt.Sprintf("%s-%d.json", base, suffix)
	}
	if err := copyFile(a.dataFile, filepath.Join(a.backupDir, filename)); err != nil {
		return err
	}
	a.logf("Backup creato: backup/%s", filename)
	return a.pruneBackups()
}

func (a *app) pruneBackups() error {
	backups, err := a.listBackups()
	if err != nil {
		return err
	}
	for len(backups) > a.backupsToKeep {
		if err := os.Remove(filepath.Join(a.backupDir, backups[0])); err != nil {
			return err
		}
		backups = backups[1:]
	}
	return nil
}

func (a *app) restoreLatestValidBackup() (envelope, string, error) {
	backups, err := a.listBackups()
	if err != nil {
		return envelope{}, "", err
	}
	for i := len(backups) - 1; i >= 0; i-- {
		bytes, err := os.ReadFile(filepath.Join(a.backupDir, backups[i]))
		if err != nil {
			continue
		}
		var payload envelope
		if json.Unmarshal(bytes, &payload) != nil || validateEnvelope(payload) != nil {
			continue
		}
		if err := a.atomicWrite(bytes); err != nil {
			return envelope{}, "", err
		}
		a.logf("File dati illeggibile: ripristinato backup/%s", backups[i])
		return payload, revisionOf(bytes), nil
	}
	return envelope{}, "", errors.New("file dati non valido e nessun backup ripristinabile")
}

func (a *app) atomicWrite(bytes []byte) error {
	temporary, err := os.CreateTemp(a.dataDir, ".nutripath-dati.json.tmp-*")
	if err != nil {
		return err
	}
	temporaryName := temporary.Name()
	defer os.Remove(temporaryName)
	if err := temporary.Chmod(0o600); err != nil {
		temporary.Close()
		return err
	}
	if _, err := temporary.Write(bytes); err != nil {
		temporary.Close()
		return err
	}
	if err := temporary.Sync(); err != nil {
		temporary.Close()
		return err
	}
	if err := temporary.Close(); err != nil {
		return err
	}
	return os.Rename(temporaryName, a.dataFile)
}

func copyFile(source, destination string) error {
	input, err := os.Open(source)
	if err != nil {
		return err
	}
	defer input.Close()
	output, err := os.OpenFile(destination, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	if _, err := io.Copy(output, input); err != nil {
		output.Close()
		return err
	}
	return output.Close()
}

func fileExists(filename string) bool {
	_, err := os.Stat(filename)
	return err == nil
}

func (a *app) serveStatic(w http.ResponseWriter, urlPath string) {
	var candidates []string
	contentType := ""
	switch urlPath {
	case "/", "/index.html":
		candidates = []string{
			filepath.Join(a.appDir, "index.html"),
			filepath.Join(a.installDir, "dist", "index.html"),
		}
		contentType = "text/html; charset=utf-8"
	case "/logo.png":
		candidates = []string{
			filepath.Join(a.appDir, "logo.png"),
			filepath.Join(a.installDir, "src", "assets", "logo.png"),
		}
		contentType = "image/png"
	default:
		a.sendJSON(w, http.StatusNotFound, map[string]any{"ok": false, "error": "Risorsa non trovata."})
		return
	}

	for _, candidate := range candidates {
		bytes, err := os.ReadFile(candidate)
		if err != nil {
			continue
		}
		w.Header().Set("Content-Type", contentType)
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(bytes)
		return
	}
	a.sendJSON(w, http.StatusNotFound, map[string]any{"ok": false, "error": "Interfaccia NutriPath non trovata nella cartella app."})
}

func (a *app) openBrowser(url string) {
	var command *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		command = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		command = exec.Command("open", url)
	default:
		command = exec.Command("xdg-open", url)
	}
	if err := command.Start(); err != nil {
		a.logf("Apertura browser non riuscita: %v", err)
		return
	}
	go func() { _ = command.Wait() }()
}
