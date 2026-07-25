// storage.js
// Handles writing/reading the .xlsx file to TWO locations:
//   1. Primary: phone's shared internal storage  (cordova.file.externalRootDirectory)
//   2. Backup:  removable SD card, if present     (cordova.file.externalRemovableStorage)
// Falls back gracefully if the SD card path isn't available on a device.

var Storage = (function () {

    var FOLDER_NAME = "ShopPOS";
    var FILE_NAME = "ShopData.xlsx";

    var primaryDirEntry = null;
    var backupDirEntry = null;
    var backupAvailable = false;

    function getOrCreateDir(rootPath, callback, errCallback) {
        window.resolveLocalFileSystemURL(rootPath, function (rootEntry) {
            rootEntry.getDirectory(FOLDER_NAME, { create: true }, function (dirEntry) {
                callback(dirEntry);
            }, errCallback);
        }, errCallback);
    }

    function init(callback) {
        // Primary: shared phone storage
        getOrCreateDir(cordova.file.externalRootDirectory, function (dirEntry) {
            primaryDirEntry = dirEntry;

            // Backup: SD card (removable), if this device has one
            var sdPath = cordova.file.externalRemovableStorage;
            if (sdPath) {
                getOrCreateDir(sdPath, function (dirEntry2) {
                    backupDirEntry = dirEntry2;
                    backupAvailable = true;
                    callback(true, true);
                }, function () {
                    backupAvailable = false;
                    callback(true, false);
                });
            } else {
                backupAvailable = false;
                callback(true, false);
            }
        }, function (err) {
            callback(false, false);
        });
    }

    function writeArrayBufferTo(dirEntry, data, onDone, onError) {
        if (!dirEntry) { onError && onError("no dir"); return; }
        dirEntry.getFile(FILE_NAME, { create: true }, function (fileEntry) {
            fileEntry.createWriter(function (writer) {
                writer.onwriteend = function () { onDone && onDone(); };
                writer.onerror = function (e) { onError && onError(e); };
                writer.write(new Blob([data], { type: "application/octet-stream" }));
            }, onError);
        }, onError);
    }

    // Write the same data to both locations. Reports overall success only
    // if the primary write succeeds (backup failure is logged, not fatal).
    function saveDual(arrayBuffer, onDone) {
        writeArrayBufferTo(primaryDirEntry, arrayBuffer, function () {
            if (backupAvailable) {
                writeArrayBufferTo(backupDirEntry, arrayBuffer, function () {
                    onDone(true, true);
                }, function () {
                    onDone(true, false); // primary ok, backup failed
                });
            } else {
                onDone(true, false);
            }
        }, function (err) {
            onDone(false, false);
        });
    }

    function readPrimary(onDone, onError) {
        if (!primaryDirEntry) { onError && onError("not initialised"); return; }
        primaryDirEntry.getFile(FILE_NAME, { create: false }, function (fileEntry) {
            fileEntry.file(function (file) {
                var reader = new FileReader();
                reader.onloadend = function () {
                    onDone(this.result); // ArrayBuffer
                };
                reader.onerror = onError;
                reader.readAsArrayBuffer(file);
            }, onError);
        }, function () {
            onDone(null); // file doesn't exist yet — first run
        });
    }

    return {
        init: init,
        saveDual: saveDual,
        readPrimary: readPrimary,
        isBackupAvailable: function () { return backupAvailable; }
    };
})();
