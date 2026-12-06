package com.ultron.assistant;

import android.content.Context;
import android.content.res.AssetManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import dev.ihorshevchuk.piper.engine.PiperCreateOptions;
import dev.ihorshevchuk.piper.engine.PiperEngine;
import dev.ihorshevchuk.piper.player.PiperPlayer;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

import kotlin.Unit;

public final class PiperVoiceBridge {
    private static final String MODEL_NAME = "en_US-ryan-high";
    private static final String MODEL_URL =
            "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx";
    private static final String CONFIG_URL =
            "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ryan/high/en_US-ryan-high.onnx.json";
    private static final String MODEL_MD5 = "5d879a17bddf5007f76655b445ba78b4";
    private static final String CONFIG_MD5 = "444ff9d6c17218a0eb1d12a20559d869";

    private final Context context;
    private final WebView webView;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy = new AtomicBoolean(false);
    private final PiperPlayer player = new PiperPlayer();
    private volatile PiperEngine engine;

    PiperVoiceBridge(Context context, WebView webView) {
        this.context = context.getApplicationContext();
        this.webView = webView;
    }

    @JavascriptInterface
    public void testRyanVoice(String text) {
        final String spokenText = text == null || text.trim().isEmpty()
                ? "Good evening. I am ULTRON. All systems are operational. How may I assist you?"
                : text.trim();
        if (!busy.compareAndSet(false, true)) {
            sendStatus("ULTRON is already preparing or playing the voice.");
            return;
        }
        worker.execute(() -> {
            try {
                sendStatus("Preparing Ryan voice. First use downloads about 121 MB.");
                ensureVoiceFiles();
                File espeakDir = new File(context.getFilesDir(), "espeak-ng-data");
                File phondata = new File(espeakDir, "phondata");
                File englishDictionary = new File(espeakDir, "en_dict");
                if (!phondata.isFile() || !englishDictionary.isFile()) {
                    sendStatus("Preparing offline pronunciation data...");
                    deleteRecursively(espeakDir);
                    copyAssetFolder(context.getAssets(), "espeak-ng-data", espeakDir);
                    if (!phondata.isFile() || !englishDictionary.isFile()) {
                        throw new IllegalStateException("Offline pronunciation data is incomplete after copying.");
                    }
                }
                if (engine == null) {
                    sendStatus("Loading Ryan voice model...");
                    File model = new File(voiceDirectory(), MODEL_NAME + ".onnx");
                    PiperCreateOptions options = new PiperCreateOptions(
                            model.getAbsolutePath(), null, espeakDir.getAbsolutePath(), null, null);
                    engine = new PiperEngine(options, context.getFilesDir());
                }
                sendStatus("Ryan voice is ready. Starting the test...");
                player.play(engine, spokenText, 1.0f, 0, positionMs -> Unit.INSTANCE);
                sendStatus("Ryan voice test started. Tap Stop to end playback.");
            } catch (Exception error) {
                sendStatus("Ryan voice test could not start: " + safeMessage(error));
            } finally {
                busy.set(false);
            }
        });
    }

    @JavascriptInterface
    public void stopRyanVoice() {
        player.stop();
        sendStatus("Playback stopped.");
    }

    private File voiceDirectory() {
        File dir = new File(context.getFilesDir(), "voices");
        if (!dir.exists() && !dir.mkdirs()) {
            throw new IllegalStateException("Could not create voice storage.");
        }
        return dir;
    }

    private void ensureVoiceFiles() throws Exception {
        File dir = voiceDirectory();
        File model = new File(dir, MODEL_NAME + ".onnx");
        File config = new File(dir, MODEL_NAME + ".onnx.json");
        if (!isValid(model, MODEL_MD5)) {
            if (dir.getUsableSpace() < 250L * 1024L * 1024L) {
                throw new IllegalStateException("At least 250 MB of free storage is recommended for the first voice download.");
            }
            download(MODEL_URL, model, MODEL_MD5, true);
        }
        if (!isValid(config, CONFIG_MD5)) {
            download(CONFIG_URL, config, CONFIG_MD5, false);
        }
    }

    private void download(String source, File destination, String expectedMd5, boolean large) throws Exception {
        File temporary = new File(destination.getParentFile(), destination.getName() + ".part");
        HttpURLConnection connection = (HttpURLConnection) new URL(source).openConnection();
        connection.setConnectTimeout(20000);
        connection.setReadTimeout(30000);
        connection.setInstanceFollowRedirects(true);
        connection.setRequestProperty("User-Agent", "ULTRON-Android");
        try {
            connection.connect();
            int code = connection.getResponseCode();
            if (code < 200 || code >= 300) {
                throw new IllegalStateException("Voice download returned HTTP " + code + ".");
            }
            long total = connection.getContentLengthLong();
            MessageDigest digest = MessageDigest.getInstance("MD5");
            try (InputStream input = connection.getInputStream();
                 FileOutputStream output = new FileOutputStream(temporary)) {
                byte[] buffer = new byte[64 * 1024];
                long downloaded = 0;
                int count;
                int lastPercent = -1;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                    digest.update(buffer, 0, count);
                    downloaded += count;
                    if (large && total > 0) {
                        int percent = (int) (downloaded * 100 / total);
                        if (percent != lastPercent && percent % 5 == 0) {
                            lastPercent = percent;
                            sendStatus("Downloading Ryan voice model: " + percent + "%");
                        }
                    }
                }
                output.getFD().sync();
            }
            StringBuilder actual = new StringBuilder();
            for (byte value : digest.digest()) actual.append(String.format("%02x", value));
            if (!expectedMd5.equals(actual.toString())) {
                throw new IllegalStateException("Voice download verification failed. Please try again.");
            }
            if (destination.exists() && !destination.delete()) {
                throw new IllegalStateException("Could not replace the incomplete voice file.");
            }
            if (!temporary.renameTo(destination)) {
                throw new IllegalStateException("Could not save the downloaded voice model.");
            }
        } finally {
            connection.disconnect();
            if (temporary.exists()) temporary.delete();
        }
    }

    private boolean isValid(File file, String expectedMd5) {
        if (!file.isFile()) return false;
        try (InputStream input = new java.io.FileInputStream(file)) {
            MessageDigest digest = MessageDigest.getInstance("MD5");
            byte[] buffer = new byte[64 * 1024];
            int count;
            while ((count = input.read(buffer)) != -1) digest.update(buffer, 0, count);
            StringBuilder actual = new StringBuilder();
            for (byte value : digest.digest()) actual.append(String.format("%02x", value));
            return expectedMd5.equals(actual.toString());
        } catch (Exception ignored) {
            return false;
        }
    }

    private void copyAssetFolder(AssetManager assets, String assetPath, File destination) throws Exception {
        String[] children = assets.list(assetPath);
        if (children != null && children.length > 0) {
            if (destination.exists() && !destination.isDirectory()) {
                if (!destination.delete()) {
                    throw new IllegalStateException("Could not prepare pronunciation-data folder.");
                }
            }
            if (!destination.exists() && !destination.mkdirs()) {
                throw new IllegalStateException("Could not prepare pronunciation data.");
            }
            for (String child : children) {
                copyAssetFolder(assets, assetPath + "/" + child, new File(destination, child));
            }
            return;
        }

        File parent = destination.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) {
            throw new IllegalStateException("Could not prepare pronunciation-data folder.");
        }
        if (destination.isDirectory() && !deleteRecursively(destination)) {
            throw new IllegalStateException("Could not replace a pronunciation-data file.");
        }
        try (InputStream input = assets.open(assetPath);
             FileOutputStream output = new FileOutputStream(destination)) {
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            output.getFD().sync();
        }
    }

    private boolean deleteRecursively(File file) {
        if (!file.exists()) return true;
        if (file.isDirectory()) {
            File[] children = file.listFiles();
            if (children != null) {
                for (File child : children) {
                    if (!deleteRecursively(child)) return false;
                }
            }
        }
        return file.delete();
    }

    private void sendStatus(String message) {
        final String quoted = JSONObject.quote(message);
        webView.post(() -> webView.evaluateJavascript(
                "window.onPiperVoiceStatus && window.onPiperVoiceStatus(" + quoted + ");", null));
    }

    private String safeMessage(Exception error) {
        String message = error.getMessage();
        return message == null || message.trim().isEmpty()
                ? error.getClass().getSimpleName()
                : message.replace('\n', ' ').replace('\r', ' ');
    }

    void shutdown() {
        player.stop();
        PiperEngine current = engine;
        engine = null;
        if (current != null) current.close();
        worker.shutdownNow();
    }
}
