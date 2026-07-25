// settings.js
var SettingsPage = (function () {

    function render() {
        var s = Excel.data.settings;
        document.getElementById("setShopName").innerText = s.shopName || "-";
        document.getElementById("setShopPhone").innerText = s.shopPhone || "-";
        document.getElementById("setShopAddress").innerText = s.shopAddress || "-";
        document.getElementById("setPrinterName").innerText = s.printerName || "Not selected";

        var status = Storage.isBackupAvailable()
            ? "Phone storage: OK. SD card backup: OK."
            : "Phone storage: OK. SD card backup: not found on this device.";
        document.getElementById("storageStatus").innerText = status;
    }

    function editField(fieldKey, label) {
        var current = Excel.data.settings[fieldKey] || "";
        var body = '<input type="text" id="modalFieldValue" value="' + current + '" style="width:100%;padding:10px;">';
        Modal.open("Edit " + label, body, function () {
            var val = document.getElementById("modalFieldValue").value.trim();
            Excel.data.settings[fieldKey] = val;
            UI.loading(true);
            Excel.persist(function (primaryOk) {
                UI.loading(false);
                if (!primaryOk) alert("Warning: could not save to storage!");
                render();
            });
        });
    }

    function selectPrinter() {
        UI.loading(true);
        Printer.listPaired(function (devices) {
            UI.loading(false);
            if (!devices || devices.length === 0) {
                alert("No paired Bluetooth devices found. Pair your printer in Android Bluetooth settings first.");
                return;
            }
            var body = devices.map(function (d) {
                return '<div class="suggestItem" onclick="SettingsPage.choosePrinter(\'' + d.address + '\',\'' + d.name + '\')">' +
                    d.name + ' (' + d.address + ')</div>';
            }).join("");
            Modal.open("Select Printer", body, function () {}, function () {});
            // Hide OK/Cancel buttons for this pure-selection list; user taps a row instead.
        }, function (err) {
            UI.loading(false);
            alert("Could not list Bluetooth devices: " + err);
        });
    }

    function choosePrinter(address, name) {
        Excel.data.settings.printerAddress = address;
        Excel.data.settings.printerName = name;
        Modal.close();
        UI.loading(true);
        Excel.persist(function (primaryOk) {
            UI.loading(false);
            render();
        });
    }

    return { render: render, editField: editField, selectPrinter: selectPrinter, choosePrinter: choosePrinter };
})();
