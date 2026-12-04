package com.bytex95.translator;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;

/** ترجمهٔ آفلاین روی خود گوشی با ML Kit گوگل؛ بستهٔ هر زبان مقصد جداگانه
 *  و فقط یک بار دانلود می‌شود و بعد از آن بدون اینترنت کار می‌کند. */
@CapacitorPlugin(name = "OfflineTranslate")
public class OfflineTranslatePlugin extends Plugin {

    private Translator clientFor(String src, String tgt) {
        TranslatorOptions options = new TranslatorOptions.Builder()
                .setSourceLanguage(src)
                .setTargetLanguage(tgt)
                .build();
        return Translation.getClient(options);
    }

    @PluginMethod
    public void isModelDownloaded(PluginCall call) {
        String tgt = call.getString("tgt");
        if (tgt == null) {
            call.reject("missing lang");
            return;
        }
        TranslateRemoteModel model = new TranslateRemoteModel.Builder(tgt).build();
        RemoteModelManager.getInstance()
                .isModelDownloaded(model)
                .addOnSuccessListener(downloaded -> {
                    JSObject ret = new JSObject();
                    ret.put("downloaded", downloaded);
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    @PluginMethod
    public void downloadModel(PluginCall call) {
        String src = call.getString("src");
        String tgt = call.getString("tgt");
        if (src == null || tgt == null) {
            call.reject("missing lang");
            return;
        }
        Translator client = clientFor(src, tgt);
        client.downloadModelIfNeeded(new DownloadConditions.Builder().build())
                .addOnSuccessListener(v -> {
                    client.close();
                    call.resolve();
                })
                .addOnFailureListener(e -> {
                    client.close();
                    call.reject(e.getMessage());
                });
    }

    @PluginMethod
    public void translate(PluginCall call) {
        String text = call.getString("text");
        String src = call.getString("src");
        String tgt = call.getString("tgt");
        if (text == null || src == null || tgt == null) {
            call.reject("missing args");
            return;
        }
        Translator client = clientFor(src, tgt);
        client.translate(text)
                .addOnSuccessListener(out -> {
                    client.close();
                    JSObject ret = new JSObject();
                    ret.put("text", out);
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> {
                    client.close();
                    call.reject(e.getMessage());
                });
    }

    /* --- مدیریت بسته‌های زبان برای بخش «ترجمهٔ آفلاین» در تنظیمات اپ --- */

    @PluginMethod
    public void isLanguageDownloaded(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null) {
            call.reject("missing lang");
            return;
        }
        TranslateRemoteModel model = new TranslateRemoteModel.Builder(lang).build();
        RemoteModelManager.getInstance()
                .isModelDownloaded(model)
                .addOnSuccessListener(downloaded -> {
                    JSObject ret = new JSObject();
                    ret.put("downloaded", downloaded);
                    call.resolve(ret);
                })
                .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    @PluginMethod
    public void downloadLanguage(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null) {
            call.reject("missing lang");
            return;
        }
        TranslateRemoteModel model = new TranslateRemoteModel.Builder(lang).build();
        RemoteModelManager.getInstance()
                .download(model, new DownloadConditions.Builder().build())
                .addOnSuccessListener(v -> call.resolve())
                .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    @PluginMethod
    public void deleteLanguage(PluginCall call) {
        String lang = call.getString("lang");
        if (lang == null) {
            call.reject("missing lang");
            return;
        }
        TranslateRemoteModel model = new TranslateRemoteModel.Builder(lang).build();
        RemoteModelManager.getInstance()
                .deleteDownloadedModel(model)
                .addOnSuccessListener(v -> call.resolve())
                .addOnFailureListener(e -> call.reject(e.getMessage()));
    }
}
