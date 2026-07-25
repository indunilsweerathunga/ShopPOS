// app.js
document.addEventListener("deviceready", onDeviceReady, false);

function onDeviceReady() {
    UI.loading(true);
    UI.setStatus("Loading data...");

    Storage.init(function (primaryOk, backupOk) {
        if (!primaryOk) {
            UI.loading(false);
            UI.setStatus("ERROR: could not access phone storage.");
            alert("Could not access phone storage. The app cannot continue.");
            return;
        }

        Storage.readPrimary(function (buffer) {
            Excel.loadFromArrayBuffer(buffer);
            UI.loading(false);
            UI.setStatus(backupOk ? "Ready. SD card backup active." : "Ready. SD card backup not available.");
            wireEvents();
        }, function (err) {
            UI.loading(false);
            UI.setStatus("Ready (new data file will be created).");
            wireEvents();
        });
    });
}

function wireEvents() {
    var itemInput = document.getElementById("itemInput");
    var qtyInput = document.getElementById("qtyInput");

    itemInput.addEventListener("input", function () {
        Cashier.showSuggestions(itemInput.value);
    });

    itemInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter" || e.keyCode === 13) {
            e.preventDefault();
            Cashier.onItemEnter();
        }
    });

    qtyInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter" || e.keyCode === 13) {
            e.preventDefault();
            Cashier.onQtyEnter();
        }
    });
}
